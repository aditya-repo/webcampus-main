import type { Instrumentation } from "next";

/**
 * Starts monitoring (request timings and errors, sent to the control plane)
 * once per server process. Node.js only; see src/lib/monitoring.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { registerMonitoring } = await import("./lib/monitoring/register-node");
    registerMonitoring();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (error, request) => {
  // Keep the import inside this block: webpack drops it from the edge bundle
  // only when the condition wraps it (an early return is not enough).
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { recordRequestError } = await import("./lib/monitoring/register-node");
    recordRequestError(error, request);
  }
};
