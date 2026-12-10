export async function GET() {
  try {
    const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
    if (!base) throw new Error("Missing admin API URL");

    const response = await fetch(new URL("/api/v1/health", base), {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Admin API is unhealthy");

    const health = await response.json();
    if (health?.status === "ok" && health?.database === "connected") {
      return Response.json({ status: "ok", adminApi: "connected" });
    }
  } catch {
    // Keep upstream details and configuration out of the public response.
  }

  return Response.json({ status: "unavailable", adminApi: "unavailable" }, { status: 503 });
}
