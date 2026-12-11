/**
 * Request classification and route normalization for monitoring.
 * The college app keeps an identical copy in src/lib/monitoring/normalize.ts.
 *
 * Ids in paths become [id] so analytics keeps one row per route, not per record.
 */

export type RequestKind = "api" | "page" | "rsc" | "prefetch" | "image";

/** Upper limits of the response-time bands in ms; the last band is "slower". */
export const LATENCY_BANDS_MS = [100, 250, 500, 1000, 2500] as const;
export const BAND_COUNT = LATENCY_BANDS_MS.length + 1;
export const MAX_ROUTE_LENGTH = 200;
const MAX_SEGMENTS = 8;

const ID_SEGMENT =
  /^(?:c[a-z0-9]{20,31}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{16,}|\d+)$/i;
const STATIC_FILE =
  /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|pdf|txt|xml|webmanifest)$/i;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;

export function latencyBand(ms: number) {
  const index = LATENCY_BANDS_MS.findIndex((limit) => ms <= limit);
  return index === -1 ? LATENCY_BANDS_MS.length : index;
}

export function pathOnly(rawPath: string) {
  return rawPath.split(/[?#]/, 1)[0] || "/";
}

export function normalizeHost(value: string | null | undefined) {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.$/, "")
    .slice(0, 253);
}

export function normalizeRoute(rawPath: string) {
  let path = pathOnly(rawPath);
  try {
    path = decodeURI(path);
  } catch {
    // Keep the raw path when it is not valid percent-encoding.
  }
  const segments = path.replace(CONTROL_CHARS, "").split("/").filter(Boolean);
  const parts = segments.slice(0, MAX_SEGMENTS).map((segment) => {
    if (ID_SEGMENT.test(segment)) return "[id]";
    if (segment.length > 60) return "[long]";
    return segment;
  });
  const route = `/${parts.join("/")}${segments.length > MAX_SEGMENTS ? "/…" : ""}`;
  return route.slice(0, MAX_ROUTE_LENGTH);
}

/** Returns null for requests that are not worth counting (static files, dev tooling). */
export function classifyRequest(
  method: string,
  rawPath: string,
  headers: { rsc?: string; prefetch?: string },
): RequestKind | null {
  if (method === "OPTIONS" || method === "HEAD") return null;
  const path = pathOnly(rawPath);
  if (path.startsWith("/_next/image")) return "image";
  if (path.startsWith("/_next/") || path.startsWith("/__nextjs") || path === "/favicon.ico") return null;
  if (STATIC_FILE.test(path)) return null;
  if (path === "/api" || path.startsWith("/api/")) return "api";
  if (headers.rsc === "1") return headers.prefetch ? "prefetch" : "rsc";
  return "page";
}
