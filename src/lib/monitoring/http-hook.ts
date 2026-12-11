import { AsyncLocalStorage } from "node:async_hooks";
import http from "node:http";
import { performance } from "node:perf_hooks";

import { classifyRequest, normalizeHost, normalizeRoute, pathOnly, type RequestKind } from "./normalize";

/**
 * Times every request the Node.js server handles, without touching route code.
 * Installed once from instrumentation.ts. The college app keeps an identical copy.
 *
 * The callback runs after the response has finished, so recording never delays
 * a response, and errors in it are swallowed.
 */

export type MonitoredRequest = {
  method: string;
  path: string;
  route: string;
  host: string;
  kind: RequestKind;
  startedAt: number;
};

export type RequestFinished = (
  request: MonitoredRequest,
  req: http.IncomingMessage,
  res: http.ServerResponse,
  durationMs: number,
) => void;

type HookState = {
  requests: AsyncLocalStorage<MonitoredRequest>;
  httpInstalled: boolean;
  consoleInstalled: boolean;
};

const HOOK = Symbol.for("webcampus.monitoring.hook");

function hookState(): HookState {
  const holder = globalThis as typeof globalThis & { [HOOK]?: HookState };
  holder[HOOK] ??= {
    requests: new AsyncLocalStorage<MonitoredRequest>(),
    httpInstalled: false,
    consoleInstalled: false,
  };
  return holder[HOOK];
}

/** The request being handled by the current async context, if any. */
export function currentRequest() {
  return hookState().requests.getStore();
}

export function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function describeRequest(req: http.IncomingMessage): MonitoredRequest | null {
  const method = (req.method ?? "GET").toUpperCase();
  const rawPath = req.url ?? "/";
  const kind = classifyRequest(method, rawPath, {
    rsc: headerValue(req.headers.rsc),
    prefetch:
      headerValue(req.headers["next-router-prefetch"]) ??
      headerValue(req.headers["next-router-segment-prefetch"]),
  });
  if (!kind) return null;
  return {
    method,
    path: pathOnly(rawPath),
    route: normalizeRoute(rawPath),
    host: normalizeHost(headerValue(req.headers.host)),
    kind,
    startedAt: performance.now(),
  };
}

type Emit = (this: http.Server, event: string | symbol, ...args: unknown[]) => boolean;

export function installHttpHook(onFinished: RequestFinished) {
  const hook = hookState();
  if (hook.httpInstalled) return;
  hook.httpInstalled = true;

  const prototype = http.Server.prototype as unknown as { emit: Emit };
  const originalEmit = prototype.emit;

  prototype.emit = function emit(this: http.Server, event: string | symbol, ...args: unknown[]) {
    if (event !== "request") return originalEmit.call(this, event, ...args);

    const req = args[0] as http.IncomingMessage;
    const res = args[1] as http.ServerResponse;
    let request: MonitoredRequest | null = null;
    try {
      request = describeRequest(req);
    } catch {
      request = null;
    }
    if (!request) return originalEmit.call(this, event, ...args);

    const monitored = request;
    res.once("finish", () => {
      try {
        onFinished(monitored, req, res, performance.now() - monitored.startedAt);
      } catch {
        // Monitoring must never affect requests.
      }
    });
    return hook.requests.run(monitored, () => originalEmit.call(this, event, ...args));
  };
}

/**
 * Route handlers log the errors they catch with console.error before answering
 * 500. This records those errors too, with the route they happened on.
 */
export function installConsoleErrorCapture(
  onError: (error: Error, request: MonitoredRequest | undefined) => void,
) {
  const hook = hookState();
  if (hook.consoleInstalled) return;
  hook.consoleInstalled = true;

  const original = console.error;
  console.error = function error(...args: unknown[]) {
    original.apply(console, args);
    try {
      const found = args.find((arg): arg is Error => arg instanceof Error);
      if (found) onError(found, hook.requests.getStore());
    } catch {
      // Monitoring must never affect logging.
    }
  };
}
