# Joshua Marcum — Portfolio (Magic Portfolio base, cyber styling)

Personal portfolio for **Joshua Marcum, Senior Security Engineer**. It combines:

- **Structure:** [Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) by
  [Once UI](https://once-ui.com) — multi-page (Home · About · Projects · project pages),
  MDX projects, the About/résumé layout, static export for **Cloudflare Pages**.
- **Styling and content:** the earlier single-page *cyber portfolio* — dark-only charcoal and
  brushed-silver palette, Outfit + Bebas Neue type, glass cards, greyscale headshot, the
  redacted product screenshots and all profile content.
- **Motion:** [`motion`](https://motion.dev) (`motion/react`, formerly Framer Motion).

> **Licence / attribution:** Magic Portfolio is © Once UI / Lorant One and licensed
> **CC BY-NC 4.0** (see `LICENSE`). Attribution with a licence link and a "modified" note is
> kept in the footer and here. **Changes were made** (see below). This site is showcase-only and non-commercial: it presents work Joshua built, and is not used to sell those tools. Once UI's component
> library (`@once-ui-system/core`) and `motion` are MIT-licensed.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export -> ./out
npm run preview    # serve ./out with Cloudflare's local Pages runtime
python3 -m http.server 4173 -d out & node scripts/screenshot.mjs   # page screenshots
```

Requires Node.js 20.9+ (22 recommended; pinned in `.node-version`).

## Where to edit

| What | File |
|---|---|
| Name, email, social links, hero, stats, About text, work history, education, skills, contact block | `src/resources/content.tsx` |
| Projects (one MDX file each; `order`, `status`, `features`, `stack`, `shots` in front-matter) | `src/app/work/projects/*.mdx` |
| Routes, fonts, Once UI theme (custom neutral/brand), `baseURL` | `src/resources/once-ui.config.ts` |
| Design tokens (cyber palette mapped onto Once UI scales), grain, metal text, glass | `src/resources/custom.css` |
| Component styles (hero, cards, gallery/lightbox, timeline, About, project pages) | `src/resources/cyber.css` |
| Cyber components + motion primitives | `src/components/cyber/` |
| Header / footer | `src/components/Header.tsx`, `src/components/Footer.tsx` |
| Open Graph images | `public/images/og/` (regenerate: `python3 scripts/generate-og.py`) |
| Screenshots of projects (already redacted) | `public/images/projects/<slug>/` |
| Security headers / caching, redirects | `public/_headers`, `public/_redirects` |

The **EDL management** module on Master Forge (formerly the standalone EDLforge project) is the only item labelled **Coming soon**. It is not applied to Master Forge as a whole.

Anything rendered in **tan italic "TODO: …"** still needs real content.

## Animations (motion/react)

All animations use only opacity/transform (no layout shift), are ≤ 0.55 s, and honor
`prefers-reduced-motion` through `<MotionConfig reducedMotion="user">` (`MotionProvider`).

- Page transitions between routes (`src/app/template.tsx` → `PageTransition`; skipped on the
  first load so static HTML is never hidden).
- Hero entrance (staggered kicker → headline → tagline → buttons → portrait) on Home, About
  and project pages.
- Scroll-in reveals for section headings, the contact panel and project page blocks.
- Staggered reveals for the stats strip, project cards, timeline entries, education and skills.
- Hover lift / tap press on project cards, pill buttons and gallery thumbnails.
- Header active-page indicator that slides between links (`layoutId`).
- Screenshot lightbox (including the EDL gallery on Master Forge): animated open/close, cross-fade between shots,
  ←/→/Esc keys; portalled to `<body>`, scrollbar gutter reserved so locking scroll doesn't shift layout.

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

`wrangler.toml` sets `name = "jmarcum-com-portfolio"` and
`pages_build_output_dir = "out"`. The site's `baseURL` in `src/resources/once-ui.config.ts`
is currently `https://jmarcum-com-portfolio.pages.dev` (Pages names can't contain dots, so
the project is `jmarcum-com-portfolio` rather than `jmarcum.com-portfolio`). Change that
one constant when a custom domain is added. No Functions, bindings or environment variables are needed.

## What changed vs. upstream (static / Cloudflare compatibility)

- `next.config.mjs`: `output: "export"`, `trailingSlash: true`, `images.unoptimized: true`
  (no image optimizer on a static host); removed remote image patterns.
- **Removed server-only features:**
  - Password-protected routes: `src/app/api/authenticate`, `src/app/api/check-auth`,
    `src/proxy.ts` (middleware), `src/app/locked`, `src/utils/pageAccess*.ts` and the
    `cookies()` check in the work/blog pages. `RouteGuard` now only hides disabled routes.
  - Dynamic OG images (`src/app/api/og/generate` via `next/og`) and the OG proxy/fetch
    routes → replaced with static PNGs in `public/images/og/`.
  - RSS route `src/app/api/rss`.
- `src/app/work/[slug]`: `generateStaticParams` + `dynamicParams = false`.
- `sitemap.ts` / `robots.ts`: `dynamic = "force-static"`.
- **Blog and gallery disabled**: routes set to `false` and `src/app/blog`, `src/app/gallery`
  (plus their components and demo posts/photos) removed — restore from upstream to re-enable.
- Newsletter block hidden (`newsletter.display = false`).
- Added `wrangler.toml`, `public/_headers`, `public/_redirects`, `.node-version`.
- Removed upstream maintainer tooling (Vercel `vercel.json`, preview-flow workflow, FUNDING).

## Design changes (combined build)

- **Dark-only.** The theme is forced to dark in `layout.tsx`; the theme toggle and saved
  style overrides were removed.
- **Cyber tokens on Once UI:** `neutral: "custom"` and `brand: "custom"` scales in
  `custom.css` (charcoal `#101012` → silver `#e8e8ed`), page/surface/border variables pinned to
  the cyber values, accent cyan used only for focus/hover.
- **Fonts:** Outfit (headings/body/labels), Bebas Neue display lines (`.font-display`),
  Geist Mono for code.
- **Pages rebuilt in the cyber look on the Magic structure:** Home (hero with greyscale
  headshot, stats, featured tools, contact), Projects (card grid of Master Forge, Event Horizon and SnapPass Pro), project
  pages (gallery + lightbox, MDX body, "Built with", more tools), About (sticky portrait and
  contents rail, intro, career-history timeline, education, skills), 404.
- **Fixed top bar:** JM monogram, uppercase links with a sliding active pill, "Let's talk".
- Old cyan placeholder covers, avatar and Once UI wordmarks removed; OG images regenerated
  in greyscale.
- Next.js pinned to 16.4.5 (16.4.2 was flagged by the npm advisory database).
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

