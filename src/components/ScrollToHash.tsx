"use client";

import { useEffect } from "react";

/** Scroll to a #hash target after mount. Avoids useRouter so we don't
 *  dispatch App Router actions during early hydration (can throw
 *  "Router action dispatched before initialization" in Next.js 16). */
export function ScrollToHash() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const id = hash.replace("#", "");
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return null;
}
