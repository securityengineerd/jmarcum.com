"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { home } from "@/resources";
import { ease } from "./motion";

const QUOTE_INTERVAL_MS = 7000;

export function HeadlineQuotes() {
  const quotes = home.quotes;
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const startedAt = useRef(Date.now());
  const remainingMs = useRef(QUOTE_INTERVAL_MS);

  const goTo = useEffectEvent((next: number) => {
    const bounded = ((next % quotes.length) + quotes.length) % quotes.length;
    setIndex(bounded);
    remainingMs.current = QUOTE_INTERVAL_MS;
    startedAt.current = Date.now();
    setProgressKey((key) => key + 1);
  });

  useEffect(() => {
    if (reduce || quotes.length < 2 || paused) return;

    startedAt.current = Date.now();
    const id = window.setTimeout(() => {
      goTo(index + 1);
    }, remainingMs.current);

    return () => window.clearTimeout(id);
  }, [index, paused, progressKey, quotes.length, reduce]);

  const onPauseChange = (next: boolean) => {
    if (next === paused) return;
    if (next) {
      remainingMs.current = Math.max(0, remainingMs.current - (Date.now() - startedAt.current));
    } else {
      startedAt.current = Date.now();
    }
    setPaused(next);
  };

  const quote = quotes[index] ?? quotes[0];

  return (
    <div
      className="cy-quotes"
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
      onFocusCapture={() => onPauseChange(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onPauseChange(false);
        }
      }}
    >
      <div className="cy-quotes-controls">
        <div className="cy-quotes-chevrons">
          <button type="button" aria-label="Previous quote" onClick={() => goTo(index - 1)}>
            <Chevron direction="prev" />
          </button>
          <button type="button" aria-label="Next quote" onClick={() => goTo(index + 1)}>
            <Chevron direction="next" />
          </button>
        </div>

        <div className="cy-quotes-tabs" role="tablist" aria-label="Quote navigation">
          {quotes.map((item, i) => {
            const state = i < index ? "done" : i === index ? "active" : "upcoming";
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Quote ${i + 1} of ${quotes.length}`}
                className="cy-quotes-tab"
                onClick={() => goTo(i)}
              >
                <span
                  key={state === "active" ? `active-${progressKey}` : `${state}-${i}`}
                  className={`cy-quotes-fill${state === "active" ? " is-active" : ""}${state === "done" ? " is-done" : ""}`}
                  style={
                    state === "active"
                      ? ({
                          "--quote-duration": `${QUOTE_INTERVAL_MS}ms`,
                          ...(paused || reduce ? { animationPlayState: "paused" } : null),
                          ...(reduce ? { transform: "scaleX(1)", animation: "none" } : null),
                        } as CSSProperties)
                      : undefined
                  }
                  data-paused={state === "active" && paused ? "true" : undefined}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="cy-quotes-stage" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={quote}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35 }}
          >
            <RevealedQuote text={quote} reduce={!!reduce} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function RevealedQuote({ text, reduce }: { text: string; reduce: boolean }) {
  const words = text.split(" ");

  return (
    <p className="cy-quote-text">
      {words.map((word, i) => (
        <motion.span
          key={`${text}-${i}-${word}`}
          className="cy-quote-word"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduce ? 0 : 0.55,
            delay: reduce ? 0 : 0.04 + i * 0.032,
            ease,
          }}
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

function Chevron({ direction }: { direction: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 16 16" className="cy-quotes-chevron" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      {direction === "prev" ? (
        <path d="M10 3.5 5.5 8 10 12.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M6 3.5 10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
