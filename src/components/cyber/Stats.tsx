"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { home } from "@/resources";

/** easeOutExpo — matches Animated Stats Pro’s scroll counter feel. */
const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

function parseStatValue(value: string): { amount: number; suffix: string; decimals: number } {
  const match = value.trim().match(/^([\d.]+)(.*)$/);
  if (!match) return { amount: 0, suffix: value, decimals: 0 };
  const raw = match[1];
  const decimals = raw.includes(".") ? (raw.split(".")[1]?.length ?? 0) : 0;
  return { amount: Number(raw), suffix: match[2] ?? "", decimals };
}

function formatAmount(n: number, decimals: number) {
  if (decimals > 0) return n.toFixed(decimals);
  return String(Math.round(n));
}

function AnimatedNumber({
  value,
  active,
  reduce,
}: {
  value: string;
  active: boolean;
  reduce: boolean;
}) {
  const { amount, suffix, decimals } = parseStatValue(value);
  const motionValue = useMotionValue(0);
  const hasPlayed = useRef(false);
  const [amountText, setAmountText] = useState(() =>
    reduce ? formatAmount(amount, decimals) : formatAmount(0, decimals),
  );

  useMotionValueEvent(motionValue, "change", (latest) => {
    setAmountText(formatAmount(latest, decimals));
  });

  useEffect(() => {
    if (reduce) {
      hasPlayed.current = true;
      setAmountText(formatAmount(amount, decimals));
      return;
    }

    // Play once; ignore later inView flickers / remounts within the same mount.
    if (!active || hasPlayed.current) {
      if (hasPlayed.current) setAmountText(formatAmount(amount, decimals));
      return;
    }

    hasPlayed.current = true;
    const controls = animate(motionValue, amount, {
      duration: 1.45,
      ease: easeOutExpo,
    });
    return () => controls.stop();
  }, [active, amount, decimals, motionValue, reduce]);

  return (
    <>
      <span className="cy-stat-number">{amountText}</span>
      {suffix ? <span className="cy-stat-suffix">{suffix}</span> : null}
    </>
  );
}

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (inView || reduce) setShow(true);
  }, [inView, reduce]);

  return (
    <motion.div
      ref={ref}
      className="cy-stats"
      aria-label="Highlights"
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
      transition={{ duration: 0.7, ease: easeOutExpo }}
    >
      {home.stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          className="cy-stat"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{
            duration: 0.55,
            delay: reduce || !show ? 0 : 0.08 + index * 0.1,
            ease: easeOutExpo,
          }}
        >
          <p className="cy-stat-value font-display">
            <AnimatedNumber value={stat.value} active={show} reduce={!!reduce} />
          </p>
          <p className="cy-stat-label">{stat.label}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
