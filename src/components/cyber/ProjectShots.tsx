"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@once-ui-system/core";
import type { Shot } from "@/utils/utils";
import { ease } from "./motion";

function ShotImage({ shot, className, eager }: { shot: Shot; className?: string; eager?: boolean }) {
  return (
    <picture>
      <source type="image/webp" srcSet={shot.webp} />
      <img
        src={shot.jpg}
        alt={shot.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

/**
 * Screenshot gallery with thumbnails and an animated lightbox (ported from the
 * cyber portfolio's ProductShots). Keyboard: ←/→ to page, Esc to close.
 * The main frame uses a fixed aspect ratio, so switching shots never shifts layout.
 */
export function ProjectShots({
  shots,
  label,
  eager,
  aspect = "954 / 788",
}: {
  shots: Shot[];
  label: string;
  eager?: boolean;
  aspect?: string;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const shot = shots[active] ?? shots[0];
  const many = shots.length > 1;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const step = useCallback(
    (delta: number) => setActive((i) => (i + delta + shots.length) % shots.length),
    [shots.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step]);

  if (!shot) return null;

  return (
    <div className="cy-shots">
      <button
        type="button"
        className="cy-shots-main"
        style={{ aspectRatio: aspect }}
        onClick={() => setOpen(true)}
        aria-label={`Enlarge screenshot: ${shot.alt}`}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={shot.jpg}
            className="cy-shots-frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ShotImage shot={shot} eager={eager} />
          </motion.span>
        </AnimatePresence>
        <span className="cy-shots-expand" aria-hidden>
          <Icon name="expand" size="xs" />
        </span>
      </button>

      {many && (
        <div className="cy-shots-thumbs" role="tablist" aria-label={`${label} screenshots`}>
          {shots.map((item, index) => (
            <motion.button
              key={item.jpg}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={item.alt}
              onClick={() => setActive(index)}
              className={`cy-shots-thumb ${index === active ? "is-active" : ""}`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              <ShotImage shot={item} />
            </motion.button>
          ))}
        </div>
      )}

      {/* Portal to <body>: the card is transformed on hover, which would
          otherwise trap position:fixed inside it. */}
      {mounted && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={shot.alt}
            className="cy-lightbox"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button type="button" className="cy-lightbox-close" onClick={() => setOpen(false)} autoFocus>
              <Icon name="close" size="xs" /> Close
            </button>
            {many && (
              <>
                <button
                  type="button"
                  className="cy-lightbox-nav is-prev"
                  aria-label="Previous screenshot"
                  onClick={(event) => {
                    event.stopPropagation();
                    step(-1);
                  }}
                >
                  <Icon name="chevronLeft" size="s" />
                </button>
                <button
                  type="button"
                  className="cy-lightbox-nav is-next"
                  aria-label="Next screenshot"
                  onClick={(event) => {
                    event.stopPropagation();
                    step(1);
                  }}
                >
                  <Icon name="chevronRight" size="s" />
                </button>
              </>
            )}
            <motion.div
              className="cy-lightbox-figure"
              onClick={(event) => event.stopPropagation()}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 4 }}
              transition={{ duration: 0.28, ease }}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={shot.jpg}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <ShotImage shot={shot} eager />
                </motion.div>
              </AnimatePresence>
              {many && (
                <p className="cy-lightbox-caption">
                  {shot.alt} · {active + 1} / {shots.length}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </div>
  );
}
