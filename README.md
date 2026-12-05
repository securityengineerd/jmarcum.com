# Joshua Marcum — Portfolio (Magic Portfolio, Cloudflare Pages edition)

Personal portfolio for **Joshua Marcum, Senior Security Engineer**, built on
[Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) by
[Once UI](https://once-ui.com) (Next.js + Once UI + MDX) and adapted to run as a
**fully static site on Cloudflare Pages**.

> **License / attribution:** Magic Portfolio is © Once UI / Lorant One and licensed
> **CC BY-NC 4.0** (see `LICENSE`). Attribution is kept in the footer ("Build your
> portfolio with Once UI") and here. **Changes were made** — see *What changed* below.
> The NonCommercial clause matters if this site is used to sell services/SaaS; a
> [Once UI Pro](https://once-ui.com/pricing) license extends it to commercial use.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export -> ./out
npm run preview    # serve ./out with Cloudflare's local Pages runtime (npx wrangler pages dev out)
```

Requires Node.js 20.9+ (22 recommended; pinned in `.node-version`).

## Where to edit

| What | File |
|---|---|
| Name, links, home headline, about page, work history, skills | `src/resources/content.tsx` |
| Theme (dark default, cyan `#00FEFF` brand), routes, header options, `baseURL` | `src/resources/once-ui.config.ts` |
| Brand colour scale, TODO styling, header spacer | `src/resources/custom.css` |
| Technology icons (react-icons) | `src/resources/icons.ts` |
| Projects / tools (one MDX file each) | `src/app/work/projects/*.mdx` |
| Placeholder avatar, OG images, project covers | `public/images/` (regenerate: `npm run placeholders`) |
| Security headers / caching | `public/_headers` |
| Redirects | `public/_redirects` |

Projects are ordered by their `publishedAt` front-matter (newest first); the date
is used only as a sort key and is not displayed. Set `baseURL` in
`once-ui.config.ts` to the final domain before going live (used for canonical
URLs, sitemap and OG tags).

Anything rendered in **amber italic "TODO: …"** still needs real content.

## Deploying to Cloudflare Pages

### Option A — Git integration (dashboard)

1. Push this repo to GitHub/GitLab.
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, pick the repo.
3. Build settings:
   - **Framework preset:** None (or "Next.js (Static HTML Export)")
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Environment variable:** `NODE_VERSION` = `22`
4. Save and deploy. Every push to the production branch redeploys; other branches get preview URLs.
5. Optional: **Custom domains** → add your domain, then update `baseURL`.

### Option B — Wrangler CLI (direct upload)

```bash
npm run build
npx wrangler login                 # once
npx wrangler pages deploy out      # project name comes from wrangler.toml
```

`wrangler.toml` sets `name = "joshua-marcum-portfolio"` and
`pages_build_output_dir = "out"`. No Functions, bindings or environment variables are needed.

## What changed vs. upstream (static / Cloudflare compatibility)

- `next.config.mjs`: `output: "export"`, `trailingSlash: true`, `images.unoptimized: true`
  (no image optimizer on a static host); removed remote image patterns.
- **Removed server-only features:**
  - Password-protected routes: `src/app/api/authenticate`, `src/app/api/check-auth`,
    `src/proxy.ts` (middleware), `src/app/locked`, `src/utils/pageAccess*.ts` and the
    `cookies()` check in the work/blog pages. `RouteGuard` now only hides disabled routes.
  - Dynamic OG images (`src/app/api/og/generate` via `next/og`) and the OG proxy/fetch
    routes → replaced with static PNGs in `public/images/og/` and project covers.
  - RSS route `src/app/api/rss`.
- `src/app/work/[slug]`: `generateStaticParams` + `dynamicParams = false`.
- `sitemap.ts` / `robots.ts`: `dynamic = "force-static"`.
- **Blog and gallery disabled**: routes set to `false` and `src/app/blog`, `src/app/gallery`
  (plus their components and demo posts/photos) removed — restore from upstream to re-enable.
- Newsletter block hidden (`newsletter.display = false`).
- Added `wrangler.toml`, `public/_headers`, `public/_redirects`, `.node-version`.
- Removed upstream maintainer tooling (Vercel `vercel.json`, preview-flow workflow, FUNDING).

## Design changes

- **Fixed top navigation bar** on every breakpoint (upstream floats a pill that moves to
  the bottom on mobile), using the same Once UI `ToggleButton`s, with a monogram, location
  and local time; it blurs/darkens on scroll.
- Dark theme by default (`theme: "dark"`), neutral `gray`, custom brand scale built around
  `#00FEFF`, accent `cyan`, `rounded` borders. The theme toggle still works.
- Technology icons from `react-icons` (Simple Icons, Font Awesome, Tabler, VS Code icons).

---

# Upstream: Magic Portfolio

Magic Portfolio is a simple, clean, beginner-friendly portfolio template. It supports an MDX-based content system for projects and blog posts, an about / CV page and a gallery.

View the demo [here](https://magic-portfolio-demo.vercel.app).

Launch your portfolio on [Aveiro](https://www.aveiro.app/marketplace/spotlight), our managed publishing platform. Update case studies, blog posts and content through MCP from your favorite AI tools.

## Getting started

**1. Clone the repository**
```
git clone https://github.com/once-ui-system/magic-portfolio.git
```

**2. Install dependencies**
```
npm install
```

**3. Run dev server**
```
npm run dev
```

**4. Edit config**
```
src/resources/once-ui.config.ts
```

**5. Edit content**
```
src/resources/content.tsx
```

**6. Create blog posts / projects**
```
Add a new .mdx file to src/app/blog/posts or src/app/work/projects
```

Magic Portfolio was built with [Once UI](https://once-ui.com) for [Next.js](https://nextjs.org). It requires Node.js 20.9 or later.

## Documentation

Docs available at: [docs.once-ui.com](https://docs.once-ui.com/docs/magic-portfolio/quick-start)

## Features

### Once UI
- All tokens, components & features of [Once UI](https://once-ui.com)

### SEO
- Static open-graph images (this fork; upstream generates them with next/og)
- Automatic schema and metadata generation based on the content file

### Design
- Responsive layout optimized for all screen sizes
- Timeless design without heavy animations and motion
- Endless customization options through [data attributes](https://once-ui.com/docs/theming)

### Content
- Render sections conditionally based on the content file
- Enable or disable pages for blog, work, gallery and about / CV
- Generate and display social links automatically
- Write math in posts with LaTeX between `$$` signs, rendered with KaTeX

### Newsletter
- Signups from the home page and blog go straight into your [Aveiro](https://www.aveiro.app) audience, where you also write and send the newsletter
- Create an embed form in Aveiro under Audience → Embed and paste its public ID as `aveiroEmbedId` in `src/resources/once-ui.config.ts`

### Localization
- A localized, earlier version of Magic Portfolio is available with the next-intl library
- To use localization, switch to the [`localization-(Once-UI-0.4.2)`](https://github.com/once-ui-system/magic-portfolio/tree/localization-%28Once-UI-0.4.2%29) branch

## Creators

Lorant One: [Threads](https://www.threads.net/@lorant.one) / [LinkedIn](https://www.linkedin.com/in/lorant-one/)

## Get involved

- Join the Design Engineers Club on [Discord](https://discord.com/invite/5EyAQ4eNdS) and share your project with us!
- Deployed your docs? Share it on the [Once UI Hub](https://once-ui.com/hub) too! We feature our favorite apps on our landing page.

## License

Distributed under the CC BY-NC 4.0 License.
- Attribution is required.
- Commercial usage is not allowed.
- You can extend the license to [Dopler CC](https://dopler.app/license) by purchasing a [Once UI Pro](https://once-ui.com/pricing) license.

See `LICENSE` for more information.

