import {
  drainErrors,
  drainMetrics,
  mergeError,
  mergeMetric,
  MONITORING_ENVIRONMENT,
  type ErrorAggregate,
  type MetricAggregate,
} from "./store";

/**
 * Sends this server's request totals and errors to the control plane, which
 * saves them (one or two database statements per batch). Totals go every
 * 5 minutes and errors every minute, and only when there is something to send.
 * Same copy of normalize/store/http-hook as webcampus-admin/src/server/monitoring.
 */

const METRIC_PUSH_MS = 5 * 60_000;
const ERROR_PUSH_MS = 60_000;
const PUSH = Symbol.for("webcampus.monitoring.push");

type PushState = { started: boolean; metricsBusy: boolean; errorsBusy: boolean; warnedAt: number };

function pushState(): PushState {
  const holder = globalThis as typeof globalThis & { [PUSH]?: PushState };
  holder[PUSH] ??= { started: false, metricsBusy: false, errorsBusy: false, warnedAt: 0 };
  return holder[PUSH];
}

function warn(message: string) {
  const state = pushState();
  // At most one warning every 10 minutes; console.warn is not captured as an error.
  if (Date.now() - state.warnedAt < 10 * 60_000) return;
  state.warnedAt = Date.now();
  console.warn(`[monitoring] ${message}`);
}

type Outcome = "sent" | "retry" | "drop";

/** The control plane sets the app itself, so rows are sent without it. */
function withoutApp<T extends { app: unknown }>(row: T): Omit<T, "app"> {
  const copy: Partial<T> = { ...row };
  delete copy.app;
  return copy as Omit<T, "app">;
}

async function send(metrics: MetricAggregate[], errors: ErrorAggregate[]): Promise<Outcome> {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
  // Read here rather than through admin-api.ts, which loads page-rendering code.
  const token = process.env.WEBCAMPUS_ADMIN_SERVICE_TOKEN?.trim();
  if (!base || !token) return "drop";
  const headers = { Authorization: `Bearer ${token}` };

  try {
    const response = await fetch(new URL("/api/v1/monitoring/ingest", base), {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json", "X-Api-Version": "v1" },
      body: JSON.stringify({
        environment: MONITORING_ENVIRONMENT,
        metrics: metrics.map(withoutApp),
        errors: errors.map(withoutApp),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return "sent";
    if (response.status >= 500 || response.status === 408 || response.status === 429) {
      warn(`The control plane could not save monitoring data (${response.status}); retrying later.`);
      return "retry";
    }
    // A batch the control plane refuses would be refused again.
    warn(`The control plane refused monitoring data (${response.status}). Check WEBCAMPUS_ADMIN_SERVICE_TOKEN.`);
    return "drop";
  } catch (error) {
    warn(`Could not reach the control plane for monitoring; retrying later. ${error instanceof Error ? error.message : ""}`);
    return "retry";
  }
}

export async function pushMetricsNow() {
  const state = pushState();
  if (state.metricsBusy) return;
  state.metricsBusy = true;
  try {
    const metrics = drainMetrics();
    if (metrics.length === 0) return;
    if ((await send(metrics, [])) === "retry") for (const metric of metrics) mergeMetric(metric);
  } finally {
    state.metricsBusy = false;
  }
}

export async function pushErrorsNow() {
  const state = pushState();
  if (state.errorsBusy) return;
  state.errorsBusy = true;
  try {
    const errors = drainErrors();
    if (errors.length === 0) return;
    if ((await send([], errors)) === "retry") for (const error of errors) mergeError(error);
  } finally {
    state.errorsBusy = false;
  }
}

export function startPushTimers() {
  const state = pushState();
  if (state.started) return;
  state.started = true;
  setInterval(() => void pushErrorsNow(), ERROR_PUSH_MS).unref();
  setInterval(() => void pushMetricsNow(), METRIC_PUSH_MS).unref();
}
