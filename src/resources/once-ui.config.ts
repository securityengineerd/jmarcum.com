import {
  DataStyleConfig,
  DisplayConfig,
  EffectsConfig,
  FontsConfig,
  NewsletterFormConfig,
  ProtectedRoutesConfig,
  RoutesConfig,
  SameAsConfig,
  SchemaConfig,
  SocialSharingConfig,
  StyleConfig,
} from "@/types";
import { home, person, social } from "./content";

// IMPORTANT: Replace with your own domain address - it's used for SEO in meta tags and schema
// TODO: set to the final domain (e.g. your custom domain or https://<project>.pages.dev)
const baseURL: string = "https://joshua-marcum-portfolio.pages.dev";

const routes: RoutesConfig = {
  "/": true,
  "/about": true,
  "/work": true,
  // Blog and gallery pages were removed for this build (no posts / photos yet).
  // To bring one back, restore src/app/blog or src/app/gallery from upstream
  // magic-portfolio and set its route to true.
  "/blog": false,
  "/gallery": false,
};

const displayConfig: DisplayConfig = {
  location: true,
  time: false,
  // Dark-only site: no theme switcher.
  themeSwitcher: false,
};

// Password-protected routes were removed: they need API routes, a signed
// cookie and middleware, none of which exist in a static Cloudflare Pages export.
const protectedRoutes: ProtectedRoutesConfig = {};

// Fonts from the cyber portfolio: Outfit for headings/body/labels, Bebas Neue
// for display lines (exposed as --font-display, used by .font-display), and
// Geist Mono for code.
import { Bebas_Neue, Geist_Mono, Outfit } from "next/font/google";

const heading = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const label = Outfit({
  variable: "--font-label",
  subsets: ["latin"],
  display: "swap",
});

const code = Geist_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
});

const display = Bebas_Neue({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const fonts: FontsConfig & { display: typeof display } = {
  heading: heading,
  body: body,
  label: label,
  code: code,
  display: display,
};

// default customization applied to the HTML in the main layout.tsx
const style: StyleConfig = {
  theme: "dark", // forced: the site is dark-only (see layout.tsx)
  neutral: "custom", // cyber greys, defined in custom.css // sand | gray | slate | mint | rose | dusk | custom
  brand: "custom", // brushed silver, defined in custom.css — blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  accent: "cyan", // matches the cyber accent (#00feff), used sparingly // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  solid: "contrast", // color | contrast
  solidStyle: "flat", // flat | plastic
  border: "rounded", // rounded | playful | conservative | sharp
  surface: "translucent", // filled | translucent
  transition: "all", // all | micro | macro
  scaling: "100", // 90 | 95 | 100 | 105 | 110
};

const dataStyle: DataStyleConfig = {
  variant: "gradient", // flat | gradient | outline
  mode: "categorical", // categorical | divergent | sequential
  height: 24, // default chart height
  axis: {
    stroke: "var(--neutral-alpha-weak)",
  },
  tick: {
    fill: "var(--neutral-on-background-weak)",
    fontSize: 11,
    line: false,
  },
};

const effects: EffectsConfig = {
  mask: {
    cursor: false,
    x: 50,
    y: 0,
    radius: 100,
  },
  gradient: {
    // Soft silver glow top-left, like the cyber hero's radial highlight.
    display: true,
    opacity: 30,
    x: 20,
    y: 0,
    width: 90,
    height: 60,
    tilt: 0,
    colorStart: "neutral-alpha-medium",
    colorEnd: "static-transparent",
  },
  dots: {
    display: false,
    opacity: 40,
    size: "2",
    color: "brand-background-strong",
  },
  grid: {
    display: false,
    opacity: 100,
    color: "neutral-alpha-medium",
    width: "0.25rem",
    height: "0.25rem",
  },
  lines: {
    display: false,
    opacity: 100,
    color: "neutral-alpha-weak",
    size: "16",
    thickness: 1,
    angle: 45,
  },
};

// Newsletter signups go straight into your Aveiro audience (https://www.aveiro.app),
// where you can write and send the newsletter too. In Aveiro, open Audience → Embed,
// create a form, add this site's domain to its allowed sites and paste the form's public ID here.
const newsletterForm: NewsletterFormConfig = {
  aveiroEmbedId: "",
  effects: {
    mask: {
      cursor: true,
      x: 50,
      y: 0,
      radius: 100,
    },
    gradient: {
      display: true,
      opacity: 90,
      x: 50,
      y: 0,
      width: 50,
      height: 50,
      tilt: 0,
      colorStart: "accent-background-strong",
      colorEnd: "static-transparent",
    },
    dots: {
      display: true,
      opacity: 20,
      size: "2",
      color: "brand-on-background-weak",
    },
    grid: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      width: "0.25rem",
      height: "0.25rem",
    },
    lines: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      size: "16",
      thickness: 1,
      angle: 90,
    },
  },
};

// default schema data — pulls from content.tsx so there's one source of truth
const schema: SchemaConfig = {
  logo: "",
  type: "Person",
  name: person.name,
  description: home.description,
  email: person.email,
};

// social links — derived from the social array in content.tsx to avoid duplication
const sameAs: SameAsConfig = {
  threads: "",
  linkedin: social.find((s) => s.name === "LinkedIn")?.link ?? "",
  discord: "",
};

// social sharing configuration for blog posts
const socialSharing: SocialSharingConfig = {
  display: true,
  platforms: {
    x: false,
    linkedin: true,
    facebook: false,
    pinterest: false,
    whatsapp: false,
    reddit: false,
    telegram: false,
    email: true,
    copyLink: true,
  },
};

export {
  displayConfig as display,
  newsletterForm,
  routes,
  protectedRoutes,
  baseURL,
  fonts,
  style,
  schema,
  sameAs,
  socialSharing,
  effects,
  dataStyle,
};
