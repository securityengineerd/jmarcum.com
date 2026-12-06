"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@once-ui-system/core";
import type { Shot } from "@/utils/utils";
import { ease } from "./motion";

const AUTOPLAY_MS = 5200;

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
        draggable={false}
      />
    </picture>
  );
}

/**
 * CMS Slider Pro–inspired horizontal carousel for project screenshots:
 * multi-item peek, drag/scroll-snap, autoplay (pause on hover), edge arrows, dots, lightbox.
 */
export function ProjectSlider({
  shots,
  label,
  eager,
  compact,
  aspect,
  autoplayOffset = 0,
  keyboard = true,
}: {
  shots: Shot[];
  label: string;
  eager?: boolean;
  /** Tighter chrome for project cards. */
  compact?: boolean;
  /** CSS aspect-ratio for each frame, e.g. "960 / 991". */
  aspect?: string;
  /** Extra ms before the first autoplay tick, so multiple sliders stay out of lockstep. */
  autoplayOffset?: number;
  /** When false, arrow keys only work inside the lightbox. Default scopes keys to hover/focus. */
  keyboard?: boolean;
}) {
  const reduce = useReducedMotion();
  const total = shots.length;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hot, setHot] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const suppressScroll = useRef(false);
  const firstTick = useRef(true);

  const shot = shots[active] ?? shots[0];

  const scrollToIndex = useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelectorAll<HTMLElement>(".cy-slider-card")[index];
    if (!card) return;
    suppressScroll.current = true;
    scroller.scrollTo({ left: card.offsetLeft - (scroller.clientWidth - card.clientWidth) / 2, behavior });
    window.setTimeout(() => {
      suppressScroll.current = false;
    }, behavior === "smooth" ? 450 : 0);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const bounded = ((next % total) + total) % total;
      setActive(bounded);
      scrollToIndex(bounded, reduce ? "auto" : "smooth");
    },
    [reduce, scrollToIndex, total],
  );

  const step = useCallback((delta: number) => goTo(active + delta), [active, goTo]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    scrollToIndex(0, "auto");
  }, [scrollToIndex]);

  useEffect(() => {
    if (open || paused || reduce || total < 2) return;
    const delay = AUTOPLAY_MS + (firstTick.current ? autoplayOffset : 0);
    const id = window.setTimeout(() => {
      firstTick.current = false;
      step(1);
    }, delay);
    return () => window.clearTimeout(id);
  }, [active, autoplayOffset, open, paused, reduce, step, total]);

  useEffect(() => {
    if (open || total < 2 || !keyboard || !hot) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hot, keyboard, open, step, total]);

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

  const onScroll = () => {
    if (suppressScroll.current) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const cards = [...scroller.querySelectorAll<HTMLElement>(".cy-slider-card")];
    if (cards.length === 0) return;
    const center = scroller.scrollLeft + scroller.clientWidth / 2;
    let best = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const mid = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });
    setActive(best);
  };

  if (!shot) return null;

  return (
    <div
      className={`cy-slider${compact ? " is-compact" : ""}${total < 2 ? " is-solo" : ""}`}
      style={aspect ? ({ "--cy-slider-aspect": aspect } as React.CSSProperties) : undefined}
      aria-roledescription="carousel"
      aria-label={`${label} screenshots`}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
      onMouseEnter={() => {
        setPaused(true);
        setHot(true);
      }}
      onMouseLeave={() => {
        setPaused(false);
        setHot(false);
      }}
      onFocusCapture={() => {
        setPaused(true);
        setHot(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
          setHot(false);
        }
      }}
    >
      <div className="cy-slider-viewport">
        <div ref={scrollerRef} className="cy-slider-scroller" onScroll={onScroll}>
          {shots.map((item, index) => {
            const focused = index === active;
            return (
              <button
                key={item.jpg}
                type="button"
                className={`cy-slider-card${focused ? " is-active" : ""}`}
                aria-label={`Enlarge screenshot: ${item.alt}`}
                aria-current={focused ? "true" : undefined}
                onClick={(event) => {
                  event.stopPropagation();
                  if (index !== active) {
                    goTo(index);
                    return;
                  }
                  setOpen(true);
                }}
              >
                <span className="cy-slider-frame">
                  <ShotImage shot={item} eager={eager && Math.abs(index - active) <= 1} />
                </span>
              </button>
            );
          })}
        </div>

        {total >= 2 && (
          <>
            <button
              type="button"
              className="cy-slider-arrow is-prev"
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
              className="cy-slider-arrow is-next"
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
      </div>

      <div className="cy-slider-footer">
        {total >= 2 && (
          <div className="cy-slider-dots" role="tablist" aria-label={`${label} screenshots`}>
            {shots.map((item, index) => (
              <button
                key={item.jpg}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={item.alt}
                className={`cy-slider-dot${index === active ? " is-active" : ""}`}
                onClick={(event) => {
                  event.stopPropagation();
                  goTo(index);
                }}
              />
            ))}
          </div>
        )}
        <p className="cy-slider-caption" aria-live="polite">
          {shot.alt}
          {total >= 2 && (
            <span className="cy-slider-count">
              {active + 1} / {total}
            </span>
          )}
        </p>
      </div>

      {mounted &&
        createPortal(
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
                  <p className="cy-lightbox-caption">
                    {shot.alt} · {active + 1} / {total}
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
