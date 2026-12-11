import { createHash } from "node:crypto";

import { BAND_COUNT, latencyBand, type RequestKind } from "./normalize";

/**
 * In-memory totals waiting to be written. Recording only touches memory; the
 * control plane writes these in batches, and the college app sends them to the
 * control plane. The college app keeps an identical copy of this file.
 *
 * State lives on globalThis so every bundle in the process (instrumentation,
 * route handlers) shares one store.
 */

export type MonitoringApp = "admin" | "college";
export type MetricKind = RequestKind | "vital";
export const VITAL_NAMES = ["LCP", "INP", "CLS", "FCP", "TTFB"] as const;
export type VitalName = (typeof VITAL_NAMES)[number];
export const VITAL_RATINGS = ["good", "needs-improvement", "poor"] as const;
export type VitalRating = (typeof VITAL_RATINGS)[number];
export type ErrorSource = "request" | "logged";

export type MetricAggregate = {
  /** Start of the hour, ISO string */
  bucketStart: string;
  app: MonitoringApp;
  host: string;
  kind: MetricKind;
  route: string;
  method: string;
  count: number;
  errorCount: number;
  clientErrorCount: number;
  totalMs: number;
  maxMs: number;
  bands: number[];
};

export type ErrorAggregate = {
  fingerprint: string;
  app: MonitoringApp;
  host: string;
  route: string;
  method: string;
  source: ErrorSource;
  name: string;
  message: string;
  stack: string | null;
  statusCode: number | null;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
};

const MAX_METRIC_KEYS = 5_000;
const MAX_ERROR_KEYS = 500;
const STATE = Symbol.for("webcampus.monitoring.store");

type StoreState = {
  metrics: Map<string, MetricAggregate>;
  errors: Map<string, ErrorAggregate>;
  seen: WeakSet<object>;
};

function store(): StoreState {
  const holder = globalThis as typeof globalThis & { [STATE]?: StoreState };
  holder[STATE] ??= { metrics: new Map(), errors: new Map(), seen: new WeakSet() };
  return holder[STATE];
}

export const MONITORING_ENVIRONMENT =
  process.env.NODE_ENV === "production" ? "production" : "development";

/** On in production unless WEBCAMPUS_MONITORING=off; off in development unless it is "on". */
export function monitoringEnabled() {
  const flag = process.env.WEBCAMPUS_MONITORING?.trim().toLowerCase();
  if (flag === "off") return false;
  if (flag === "on") return true;
  return process.env.NODE_ENV === "production";
}

export function hourBucket(at: number) {
  const date = new Date(at);
  date.setUTCMinutes(0, 0, 0);
  return date.toISOString();
}

function metricKey(metric: Pick<MetricAggregate, "bucketStart" | "app" | "host" | "kind" | "route" | "method">) {
  return [metric.bucketStart, metric.app, metric.host, metric.kind, metric.route, metric.method].join("\u0001");
}

export function mergeMetric(metric: MetricAggregate) {
  const { metrics } = store();
  let key = metricKey(metric);
  let target = metrics.get(key);
  if (!target) {
    // Past the limit, new routes fold into one "(other)" row instead of growing memory.
    const dims = metrics.size >= MAX_METRIC_KEYS ? { ...metric, route: "(other)" } : metric;
    key = metricKey(dims);
    target = metrics.get(key);
    if (!target) {
      target = {
        ...dims,
        count: 0,
        errorCount: 0,
        clientErrorCount: 0,
        totalMs: 0,
        maxMs: 0,
        bands: new Array<number>(BAND_COUNT).fill(0),
      };
      metrics.set(key, target);
    }
  }
  target.count += metric.count;
  target.errorCount += metric.errorCount;
  target.clientErrorCount += metric.clientErrorCount;
  target.totalMs += metric.totalMs;
  target.maxMs = Math.max(target.maxMs, metric.maxMs);
  for (let band = 0; band < BAND_COUNT; band += 1) {
    target.bands[band] += metric.bands[band] ?? 0;
  }
}

export function recordRequest(input: {
  app: MonitoringApp;
  host: string;
  kind: RequestKind;
  route: string;
  method: string;
  status: number;
  durationMs: number;
  at?: number;
}) {
  const durationMs = Math.max(0, Math.round(input.durationMs * 10) / 10);
  const bands = new Array<number>(BAND_COUNT).fill(0);
  bands[latencyBand(durationMs)] = 1;
  mergeMetric({
    bucketStart: hourBucket(input.at ?? Date.now()),
    app: input.app,
    host: input.host,
    kind: input.kind,
    route: input.route,
    method: input.method,
    count: 1,
    errorCount: input.status >= 500 ? 1 : 0,
    clientErrorCount: input.status >= 400 && input.status < 500 ? 1 : 0,
    totalMs: durationMs,
    maxMs: durationMs,
    bands,
  });
}

/** Browser page-load measurements. Bands hold the good / needs improvement / poor counts. */
export function recordVital(input: {
  app: MonitoringApp;
  host: string;
  route: string;
  name: VitalName;
  value: number;
  rating: VitalRating;
  at?: number;
}) {
  const bands = new Array<number>(BAND_COUNT).fill(0);
  bands[VITAL_RATINGS.indexOf(input.rating)] = 1;
  mergeMetric({
    bucketStart: hourBucket(input.at ?? Date.now()),
    app: input.app,
    host: input.host,
    kind: "vital",
    route: input.route,
    method: input.name,
    count: 1,
    errorCount: 0,
    clientErrorCount: 0,
    totalMs: input.value,
    maxMs: input.value,
    bands,
  });
}

export function drainMetrics() {
  const state = store();
  const list = [...state.metrics.values()];
  state.metrics = new Map();
  return list;
}

// —— Errors ——————————————————————————————————————————————————————————————

const SECRET_PATTERNS: Array<[RegExp, string]> = [
  [/\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqps?):\/\/[^\s'"`]+/gi, "$1://[redacted]"],
  [/\b(bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, "$1[redacted]"],
  [/\b((?:password|passwd|secret|token|api[_-]?key|access[_-]?key)["']?\s*[:=]\s*["']?)[^\s"'&,;]+/gi, "$1[redacted]"],
];

/** Removes connection strings and credentials that error messages sometimes include. */
export function scrubSecrets(text: string) {
  return SECRET_PATTERNS.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

function describeError(error: unknown) {
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    const name = error.name || "Error";
    return {
      name: typeof code === "string" && /^[A-Z]\d{4}$/.test(code) ? `${name} (${code})` : name,
      message: error.message || name,
      stack: error.stack ?? null,
    };
  }
  if (typeof error === "string") return { name: "Error", message: error, stack: null };
  let message: string;
  try {
    message = JSON.stringify(error) ?? String(error);
  } catch {
    message = String(error);
  }
  return { name: "Error", message, stack: null };
}

/**
 * A visitor leaving mid-load (closed tab, new page) is logged by Next.js as an
 * error; it is not a fault in the app, so it is not kept.
 */
function isClientDisconnect(error: unknown) {
  if (!(error instanceof Error)) return false;
  if (error.name === "AbortError" || error.name === "ResponseAborted") return true;
  return /^(The destination stream closed early|aborted)\.?$/i.test(error.message);
}

function messageSignature(message: string) {
  return (message.split("\n", 1)[0] ?? "")
    .replace(/\b[0-9a-f]{8,}\b/gi, "#")
    .replace(/\d+/g, "#")
    .slice(0, 200);
}

function stackSignature(stack: string | null) {
  const frame = stack?.split("\n").find((line) => line.trim().startsWith("at "));
  return frame ? frame.trim().replace(/\s*\(.*\)\s*$/, "") : "";
}

export function recordError(input: {
  app: MonitoringApp;
  host: string;
  route: string;
  method: string;
  source: ErrorSource;
  error: unknown;
  statusCode?: number | null;
  at?: number;
}) {
  if (isClientDisconnect(input.error)) return;
  const state = store();
  if (typeof input.error === "object" && input.error !== null) {
    // The same error can reach both onRequestError and console.error.
    if (state.seen.has(input.error)) return;
    state.seen.add(input.error);
  }

  const described = describeError(input.error);
  const name = scrubSecrets(described.name).slice(0, 120);
  const message = scrubSecrets(described.message).slice(0, 1000);
  const stack = described.stack ? scrubSecrets(described.stack).slice(0, 8000) : null;
  const fingerprint = createHash("sha256")
    .update(
      [
        MONITORING_ENVIRONMENT,
        input.app,
        input.host,
        input.route,
        name,
        messageSignature(message),
        stackSignature(stack),
      ].join("|"),
    )
    .digest("hex")
    .slice(0, 40);

  const now = new Date(input.at ?? Date.now()).toISOString();
  mergeError({
    fingerprint,
    app: input.app,
    host: input.host,
    route: input.route,
    method: input.method,
    source: input.source,
    name,
    message,
    stack,
    statusCode: input.statusCode ?? null,
    count: 1,
    firstSeenAt: now,
    lastSeenAt: now,
  });
}

export function mergeError(error: ErrorAggregate) {
  const { errors } = store();
  const existing = errors.get(error.fingerprint);
  if (!existing) {
    if (errors.size >= MAX_ERROR_KEYS) return;
    errors.set(error.fingerprint, { ...error });
    return;
  }
  existing.count += error.count;
  if (error.lastSeenAt >= existing.lastSeenAt) {
    existing.lastSeenAt = error.lastSeenAt;
    existing.message = error.message;
    existing.stack = error.stack ?? existing.stack;
    existing.statusCode = error.statusCode ?? existing.statusCode;
  }
  if (error.firstSeenAt < existing.firstSeenAt) existing.firstSeenAt = error.firstSeenAt;
}

export function drainErrors() {
  const state = store();
  const list = [...state.errors.values()];
  state.errors = new Map();
  return list;
}
