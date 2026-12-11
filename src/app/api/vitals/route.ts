import { isSameOriginRequest } from "@/lib/college-auth/session";
import { normalizeHost, normalizeRoute } from "@/lib/monitoring/normalize";
import { monitoringEnabled, recordVital } from "@/lib/monitoring/store";
import { vitalsBeaconSchema } from "@/shared/validation/monitoring.validation";

/**
 * Page-load measurements from visitors' browsers (navigator.sendBeacon). They
 * are added up in memory and sent to the control plane with the next batch,
 * so a beacon never touches the database itself.
 */

const WINDOW_MS = 60_000;
const MAX_BEACONS_PER_ADDRESS = 30;
const beaconsByAddress = new Map<string, { count: number; startedAt: number }>();

function clientAddress(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

function tooManyFromAddress(address: string) {
  const now = Date.now();
  if (beaconsByAddress.size > 10_000) {
    for (const [key, entry] of beaconsByAddress) {
      if (now - entry.startedAt > WINDOW_MS) beaconsByAddress.delete(key);
    }
  }
  const entry = beaconsByAddress.get(address);
  if (!entry || now - entry.startedAt > WINDOW_MS) {
    beaconsByAddress.set(address, { count: 1, startedAt: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_BEACONS_PER_ADDRESS;
}

const HOST_PATTERN = /^[a-z0-9.-]{1,253}$/;

export async function POST(request: Request) {
  if (!monitoringEnabled()) return new Response(null, { status: 204 });
  if (!isSameOriginRequest(request)) return new Response(null, { status: 403 });
  if (tooManyFromAddress(clientAddress(request))) return new Response(null, { status: 429 });

  const text = await request.text();
  if (text.length > 8_000) return new Response(null, { status: 413 });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = vitalsBeaconSchema.safeParse(raw);
  if (!parsed.success) return new Response(null, { status: 422 });

  const host = normalizeHost(request.headers.get("host") ?? "");
  for (const metric of parsed.data.metrics) {
    recordVital({
      app: "college",
      host: HOST_PATTERN.test(host) ? host : "",
      route: normalizeRoute(metric.path),
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
    });
  }
  return new Response(null, { status: 204 });
}
