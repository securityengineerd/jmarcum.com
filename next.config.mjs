import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/**
 * Static export for Cloudflare Pages.
 * `next build` writes a fully static site to ./out — no Node server, API routes,
 * middleware/proxy or image optimizer are used at runtime.
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  // Allow LAN devices to use HMR when browsing the local IP in development.
  allowedDevOrigins: ["192.168.1.221"],
  images: {
    // The Next.js image optimizer needs a server; serve images as-is instead.
    unoptimized: true,
  },
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
};

export default withMDX(nextConfig);
