import { currentRequest, installConsoleErrorCapture, installHttpHook } from "./http-hook";
import { normalizeRoute } from "./normalize";
import { startPushTimers } from "./push";
import { monitoringEnabled, recordError, recordRequest } from "./store";

/** Page-load beacons are not counted as traffic. */
const NOT_COUNTED = new Set(["/api/vitals"]);

/** Host names as the control plane accepts them; anything else (bots, raw IPs with odd headers) is blank. */
function cleanHost(host: string) {
  const value = host.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  return /^[a-z0-9.-]{1,253}$/.test(value) ? value : "";
}

/** Runs once per server process, from instrumentation.ts. */
export function registerMonitoring() {
  if (!monitoringEnabled()) return;

  installHttpHook((request, _req, res, durationMs) => {
    if (NOT_COUNTED.has(request.path)) return;
    const status = res.statusCode;
    recordRequest({
      app: "college",
      // Which college website; one server serves every college domain.
      host: cleanHost(request.host),
      kind: request.kind,
      // Unknown paths (often bots) share one row instead of one each.
      route: status === 404 ? "(not found)" : request.route,
      method: request.method,
      status,
      durationMs,
    });
  });

  installConsoleErrorCapture((error, request) => {
    recordError({
      app: "college",
      host: cleanHost(request?.host ?? ""),
      route: request?.route ?? "(background)",
      method: request?.method ?? "",
      source: "logged",
      error,
    });
  });
  startPushTimers();
}

/** Errors Next.js caught while rendering or running a route (see onRequestError). */
export function recordRequestError(
  error: unknown,
  request: { path: string; method: string; headers: Record<string, string | string[] | undefined> },
) {
  if (!monitoringEnabled()) return;
  const active = currentRequest();
  const hostHeader = request.headers.host;
  const host = (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader) ?? "";
  recordError({
    app: "college",
    host: cleanHost(active?.host ?? host),
    route: active?.route ?? normalizeRoute(request.path),
    method: active?.method ?? request.method.toUpperCase(),
    source: "request",
    error,
    statusCode: 500,
  });
}
