/**
 * jmarcum.com contact form endpoint.
 *
 * POST /api/contact  (same origin as the static site; attach this Worker to the
 * route "jmarcum.com/api/contact*" — see README.md)
 *
 * Body: JSON { name, email, subject?, message, website? }
 *   - "website" is a honeypot: if filled, the request is accepted but dropped.
 * Delivery: Cloudflare Email Service "send_email" binding (env.EMAIL.send),
 * which can deliver to a verified destination address on the free plan when
 * Email Routing is configured. Sender, recipient and allowed origins come from
 * Worker vars/secrets, never from committed source.
 */

interface Env {
  EMAIL: SendEmail;
  /** Address the notification is sent from; must be on a domain in this Cloudflare account. */
  CONTACT_FROM: string;
  /** Verified destination address that receives the messages (set with: wrangler secret put CONTACT_TO). */
  CONTACT_TO: string;
  /** Comma-separated list of browser origins allowed to submit. */
  ALLOWED_ORIGINS?: string;
  /** Optional Workers rate-limit binding. */
  RATE_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const LIMITS = { name: 100, email: 254, subject: 150, message: 5000, body: 32 * 1024 };
const EMAIL_RE = /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]{2,}$/;
const DEFAULT_ORIGINS = "https://jmarcum.com,https://www.jmarcum.com";

function allowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS)
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin && allowedOrigins(env).includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Accept";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function json(body: unknown, status: number, origin: string | null, env: Env): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...corsHeaders(origin, env),
    },
  });
}

/** Remove CR/LF and other control characters (header-injection guard) and trim. */
function cleanLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max + 1);
}

/** Normalise newlines in the message body, drop other control characters. */
function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, "")
    .trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);

    if (url.pathname !== "/api/contact" && url.pathname !== "/api/contact/") {
      return json({ error: "Not found." }, 404, origin, env);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405, origin, env);
    }

    // Browsers always send Origin on cross-site and same-site POST requests.
    // Only accept submissions from the portfolio itself.
    if (!origin || !allowedOrigins(env).includes(origin)) {
      return json({ error: "Forbidden." }, 403, origin, env);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return json({ error: "Expected JSON." }, 415, origin, env);
    }

    const raw = await request.text();
    if (raw.length > LIMITS.body) {
      return json({ error: "Message is too large." }, 413, origin, env);
    }
    let data: Record<string, unknown>;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("bad");
      data = parsed as Record<string, unknown>;
    } catch {
      return json({ error: "Invalid JSON." }, 400, origin, env);
    }

    // Honeypot: real visitors never see or fill "website". Pretend success.
    if (typeof data.website === "string" && data.website.trim() !== "") {
      return json({ ok: true }, 200, origin, env);
    }

    const name = cleanLine(data.name, LIMITS.name);
    const email = cleanLine(data.email, LIMITS.email);
    const subject = cleanLine(data.subject, LIMITS.subject);
    const message = cleanMessage(data.message);

    const problems: string[] = [];
    if (!name) problems.push("name");
    if (name.length > LIMITS.name) problems.push("name (too long)");
    if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) problems.push("email");
    if (subject.length > LIMITS.subject) problems.push("subject (too long)");
    if (!message) problems.push("message");
    if (message.length > LIMITS.message) problems.push("message (too long)");
    if (problems.length > 0) {
      return json({ error: "Please check these fields: " + problems.join(", ") + "." }, 400, origin, env);
    }

    if (env.RATE_LIMITER) {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return json({ error: "Too many messages. Please wait a minute and try again." }, 429, origin, env);
      }
    }

    if (!env.CONTACT_TO || !env.CONTACT_FROM) {
      console.error("contact: CONTACT_TO secret or CONTACT_FROM var is not configured");
      return json({ error: "The contact form isn't available right now. Please reach out on LinkedIn." }, 503, origin, env);
    }

    const mailSubject = subject ? "[jmarcum.com] " + subject : "[jmarcum.com] New message from " + name;
    const text = [
      "New message from the jmarcum.com contact form",
      "",
      "Name:    " + name,
      "Email:   " + email,
      "Subject: " + (subject || "(none)"),
      "",
      message,
      "",
      "--",
      "Reply to this email to answer " + name + " directly.",
    ].join("\n");
    const html =
      '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.5;color:#111">' +
      '<p style="color:#555;margin:0 0 12px">New message from the jmarcum.com contact form</p>' +
      '<table style="border-collapse:collapse;margin-bottom:16px">' +
      '<tr><td style="padding:2px 12px 2px 0;color:#555">Name</td><td>' + escapeHtml(name) + "</td></tr>" +
      '<tr><td style="padding:2px 12px 2px 0;color:#555">Email</td><td>' + escapeHtml(email) + "</td></tr>" +
      '<tr><td style="padding:2px 12px 2px 0;color:#555">Subject</td><td>' + escapeHtml(subject || "(none)") + "</td></tr>" +
      "</table>" +
      '<div style="white-space:pre-wrap;border-left:3px solid #ddd;padding-left:12px">' + escapeHtml(message) + "</div>" +
      '<p style="color:#777;font-size:13px;margin-top:20px">Reply to this email to answer ' + escapeHtml(name) + " directly.</p>" +
      "</div>";

    try {
      await env.EMAIL.send({
        to: env.CONTACT_TO,
        from: { email: env.CONTACT_FROM, name: "jmarcum.com contact form" },
        replyTo: { email, name },
        subject: mailSubject,
        text,
        html,
      });
    } catch (err) {
      const e = err as { code?: string; message?: string };
      console.error("contact: send failed", e.code ?? "", e.message ?? String(err));
      return json({ error: "Couldn't send your message. Please try again later or reach out on LinkedIn." }, 502, origin, env);
    }

    return json({ ok: true }, 200, origin, env);
  },
} satisfies ExportedHandler<Env>;
