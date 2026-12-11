import { isSameOriginRequest } from "@/lib/college-auth/session";
import { adminServiceHeaders, readPublishedTenant } from "@/lib/platform/v1/admin-api";
import { API_ERROR_CODES, zodToValidationErrors } from "@/shared/api-error";
import { createContactMessageSchema } from "@/shared/validation/college-contact-message.validation";

/**
 * Public "Contact us" form. Anyone may post here, so it checks the origin,
 * limits how often one address can send, and drops obvious bots (the hidden
 * "website" field), then saves the message through the admin API.
 */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_MESSAGES_PER_ADDRESS = 5;
const messagesByAddress = new Map<string, { count: number; startedAt: number }>();

function jsonError(status: number, message: string, headers?: Record<string, string>) {
  return Response.json({ error: message }, { status, headers });
}

function clientAddress(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

function tooManyFromAddress(address: string) {
  const now = Date.now();
  if (messagesByAddress.size > 10_000) {
    for (const [key, entry] of messagesByAddress) {
      if (now - entry.startedAt > WINDOW_MS) messagesByAddress.delete(key);
    }
  }
  const entry = messagesByAddress.get(address);
  if (!entry || now - entry.startedAt > WINDOW_MS) {
    messagesByAddress.set(address, { count: 1, startedAt: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_MESSAGES_PER_ADDRESS;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError(403, "Send your message from the college website.");

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw || typeof raw !== "object") return jsonError(422, "Fill in the form and try again.");

  const parsed = createContactMessageSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Please correct the highlighted fields.",
        code: API_ERROR_CODES.VALIDATION_ERROR,
        errors: zodToValidationErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  // Bots fill every field; people never see this one. Pretend it worked.
  if (typeof raw.website === "string" && raw.website.trim()) {
    return Response.json({ ok: true }, { status: 201 });
  }

  if (tooManyFromAddress(clientAddress(request))) {
    return jsonError(429, "You have sent several messages already. Please try again in 15 minutes.", {
      "Retry-After": "900",
    });
  }

  const published = await readPublishedTenant();
  if (published.status !== "ready") return jsonError(503, "The contact form is not available right now.");

  try {
    const target = new URL(`/api/v1/tenants/${published.tenantId}/contact-messages`, published.base);
    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Api-Version": "v1",
        ...adminServiceHeaders(),
      },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    if (upstream.status === 422) {
      return new Response(await upstream.text(), {
        status: 422,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (!upstream.ok) {
      if (upstream.status === 401) {
        console.warn("The admin API refused the contact form. Set the same WEBCAMPUS_ADMIN_SERVICE_TOKEN in both apps.");
      }
      return jsonError(502, "Your message could not be sent right now. Please try again later.");
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Contact form submit failed", error);
    return jsonError(502, "Your message could not be sent right now. Please try again later.");
  }
}
