// Full-page screenshots of every route at 1440 and 390 wide.
// Usage: serve ./out on :4173 (e.g. `python3 -m http.server 4173 -d out`), then
//        node scripts/screenshot.mjs
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function loadPlaywright() {
  const roots = [];
  const npx = "/home/box/.npm/_npx";
  if (existsSync(npx)) for (const n of readdirSync(npx)) roots.push(path.join(npx, n, "node_modules"));
  roots.push("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules");
  roots.push(path.resolve("node_modules"));
  for (const r of roots) {
    try {
      return createRequire(path.join(r, "shim.js"))("playwright");
    } catch {}
  }
  throw new Error("Could not resolve the playwright package");
}

const { chromium } = loadPlaywright();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "screenshots");
const base = process.env.SHOT_URL ?? "http://127.0.0.1:4173";
const slugs = readdirSync(path.join(root, "src/app/work/projects"))
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => f.replace(/\.mdx$/, ""));
const pages = [
  { name: "home", path: "/" },
  { name: "about", path: "/about/" },
  { name: "work", path: "/work/" },
  ...slugs.map((s) => ({ name: `work-${s}`, path: `/work/${s}/` })),
  // Cloudflare Pages serves out/404.html for unknown paths; load it directly.
  { name: "404", path: "/404.html" },
];
const viewports = [
  { w: 1440, h: 900 },
  { w: 390, h: 844 },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-dev-shm-usage"] });
const written = [];
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, colorScheme: "dark" });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p.path, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += Math.floor(vp.h * 0.6)) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(220);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(700);
    const file = path.join(outDir, `${p.name}-${vp.w}.png`);
    await page.screenshot({ path: file, fullPage: true });
    written.push(file);
  }
  // EDLforge lightbox (animated open), viewport-sized.
  await page.goto(base + "/work/edlforge/", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.click(".cy-shots-main");
  await page.waitForTimeout(1500);
  const lb = path.join(outDir, `edlforge-lightbox-${vp.w}.png`);
  await page.screenshot({ path: lb });
  written.push(lb);
  await ctx.close();
}
await browser.close();
console.log(written.join("\n"));
