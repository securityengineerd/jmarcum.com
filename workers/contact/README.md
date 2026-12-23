# jmarcum.com contact form Worker

Handles `POST /api/contact` for the contact modal on jmarcum.com and delivers each
message by email using Cloudflare's `send_email` binding (`env.EMAIL.send(...)`, the
structured Email Service API). Everything stays inside Cloudflare: the static
site is on Cloudflare Pages, this Worker owns the `/api/contact` route on the same
hostname, and delivery goes to a **verified destination address** through
Email Routing / Email Service, which is free on the Workers Free plan.

Joshua's address is never published on the site and must never be committed
here either — this repository is public. The recipient is a Worker secret, and
the real `wrangler.jsonc` is git-ignored.

## Files

| File | Purpose |
| --- | --- |
| `src/index.ts` | Request validation + email sending |
| `wrangler.jsonc.example` | Template config (placeholders only) |
| `package.json`, `tsconfig.json` | Worker-only tooling; excluded from the Next.js typecheck |

## Request handling

1. `OPTIONS` → CORS preflight (only for allowed origins). Anything other than `POST` → 405.
2. `Origin` must be in `ALLOWED_ORIGINS` (default `https://jmarcum.com,https://www.jmarcum.com`) → otherwise 403.
3. Body must be JSON, ≤ 32 KB.
4. Honeypot: if `website` is non-empty, respond `200 { ok: true }` and send nothing.
5. `name`, `email`, `message` required; `subject` optional. Limits: name 100, email 254, subject 150, message 5,000 characters. Email format checked.
6. CR/LF and control characters are stripped from name/email/subject (header-injection guard); the message keeps line breaks only.
7. Optional `RATE_LIMITER` binding (per IP) → 429 when exceeded.
8. Sends to `CONTACT_TO` from `CONTACT_FROM`, with `Reply-To` set to the visitor, subject prefixed `[jmarcum.com]`, plain-text and HTML bodies (HTML-escaped).

## One-time setup (when ready to go live)

```sh
cd workers/contact
npm install
cp wrangler.jsonc.example wrangler.jsonc
```

1. **Email Routing**: Cloudflare dashboard → jmarcum.com → *Compute* / *Email* →
   **Email Routing** → enable it (adds the MX/SPF records Cloudflare needs).
2. **Destination address**: Email Routing → *Destination addresses* → add the
   inbox that should receive contact messages and confirm the verification email.
3. Edit the local `wrangler.jsonc`: replace
   `REPLACE_WITH_VERIFIED_DESTINATION_EMAIL` with that verified address (or delete the
   `destination_address` line to leave the binding unrestricted). Do not commit it.
4. Store the recipient as a secret:
   ```sh
   npx wrangler secret put CONTACT_TO
   ```
5. Deploy the Worker (creates the `jmarcum.com/api/contact*` routes):
   ```sh
   npx wrangler deploy
   ```
6. Test from the live site: open the **Email** button, send a message, and check
   the inbox (and spam folder). Replying to the notification replies to the visitor.

The site itself needs no configuration: the modal posts to the same-origin
`/api/contact`. To point it elsewhere, build with `NEXT_PUBLIC_CONTACT_ENDPOINT`.

Until the Worker is deployed, `/api/contact` is served by Pages and returns 404,
so the modal shows its error message ("Couldn't send…").

## Local development

```sh
npx wrangler dev            # local send_email simulation writes messages to .wrangler/
npm run typecheck
```

```sh
curl -i -X POST http://localhost:8787/api/contact \
  -H 'Origin: https://jmarcum.com' -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"visitor@example.com","subject":"Hi","message":"Hello"}'
```
