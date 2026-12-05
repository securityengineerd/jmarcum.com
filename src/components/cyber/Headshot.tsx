"use client";

import { useEffect, useRef, useState } from "react";
import { person } from "@/resources";

/**
 * Greyscale circular headshot with the brushed-metal arc, ported from the
 * cyber portfolio. Greyscale, silver tint and vignette are baked into
 * /images/headshot/joshua-marcum.{avif,webp,jpg}; don't re-desaturate here.
 * The box is a fixed square (aspect-ratio), so loading never shifts layout.
 */
export function Headshot({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const initials = `${person.firstName[0]}${person.lastName[0]}`;

  // On a static export the image can finish loading before hydration, in
  // which case onLoad never fires. Check after mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
    }
  }, []);

  return (
    <div className={`cy-headshot ${className ?? ""}`}>
      <svg className="cy-headshot-ring" viewBox="0 0 400 400" aria-hidden>
        <circle cx="200" cy="200" r="188" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle
          cx="200"
          cy="200"
          r="188"
          fill="none"
          stroke="url(#cy-arc-metal)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="780 400"
          transform="rotate(-24 200 200)"
        />
        <defs>
          <linearGradient id="cy-arc-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6a6a72" />
            <stop offset="40%" stopColor="#f2f2f6" />
            <stop offset="70%" stopColor="#8a8a92" />
            <stop offset="100%" stopColor="#d8d8de" />
          </linearGradient>
        </defs>
      </svg>
      <div className="cy-headshot-photo">
        <div className="cy-headshot-initials font-display" aria-hidden={loaded && !failed}>
          {initials}
        </div>
        {!failed && (
          <picture style={{ opacity: loaded ? 1 : 0 }}>
            <source srcSet="/images/headshot/joshua-marcum.avif" type="image/avif" />
            <source srcSet="/images/headshot/joshua-marcum.webp" type="image/webp" />
            <img
              ref={imgRef}
              src="/images/headshot/joshua-marcum.jpg"
              alt="Portrait of Joshua Marcum, facing left"
              width={800}
              height={800}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          </picture>
        )}
        <div aria-hidden className="cy-headshot-vignette" />
        <div aria-hidden className="cy-headshot-fade" />
      </div>
    </div>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="currentColor" aria-hidden>
      <path d="M16 0c.4 6.8 2.4 11.4 8 15.2-5.6 3.8-7.6 8.4-8 15.2-.4-6.8-2.4-11.4-8-15.2C13.6 11.4 15.6 6.8 16 0Z" />
    </svg>
  );
}
