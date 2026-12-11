"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Sends page-load measurements (Web Vitals) from college website pages to the
 * server in small batches. Sending uses navigator.sendBeacon, which does not
 * delay the page and still works while the tab is closing.
 */

type Metric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];
type Sample = { name: string; value: number; rating: string; path: string };

const ENDPOINT = "/api/vitals";
const REPORTED = new Set(["LCP", "INP", "CLS", "FCP", "TTFB"]);
const queue: Sample[] = [];
let listening = false;

function flush() {
  if (queue.length === 0) return;
  const metrics = queue.splice(0, 10);
  const body = JSON.stringify({ metrics });
  // text/plain keeps the beacon a simple request with no preflight.
  const blob = new Blob([body], { type: "text/plain" });
  if (!navigator.sendBeacon?.(ENDPOINT, blob)) {
    void fetch(ENDPOINT, { method: "POST", body, keepalive: true, credentials: "same-origin" }).catch(() => {});
  }
  if (queue.length > 0) flush();
}

function report(metric: Metric) {
  if (!REPORTED.has(metric.name)) return;
  queue.push({
    name: metric.name,
    value: Math.max(0, Math.min(60_000, metric.value)),
    rating: metric.rating,
    path: window.location.pathname.slice(0, 500),
  });
  if (!listening) {
    listening = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("pagehide", flush);
  }
  if (queue.length >= 10) flush();
}

export function WebVitalsReporter() {
  useReportWebVitals(report);
  return null;
}
