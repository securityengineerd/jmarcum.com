import type { Metadata } from "next";
import { baseURL } from "@/resources";

// The About page moved to /career. Cloudflare Pages serves a 301 from
// public/_redirects; this static page is the fallback for hosts that don't.
const target = `${baseURL}/career/`;

export const metadata: Metadata = {
  title: "Career",
  robots: { index: false, follow: true },
  alternates: { canonical: target },
};

export default function AboutRedirect() {
  return (
    <>
      <meta httpEquiv="refresh" content={"0; url=" + target} />
      <p>
        This page moved to <a href={target}>Career</a>.
      </p>
    </>
  );
}
