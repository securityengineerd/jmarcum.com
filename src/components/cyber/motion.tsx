"use client";

/**
 * Motion primitives (motion/react, formerly Framer Motion).
 *
 * Rules: animate only opacity and transform (no layout shift), keep it short
 * (≤ 0.55 s), and honor prefers-reduced-motion via <MotionConfig
 * reducedMotion="user"> in MotionProvider — transforms are dropped and only
 * opacity fades remain for users who ask for reduced motion.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion, type HTMLMotionProps } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { CAL_TRIGGER_PROPS, onCalTriggerClick } from "@/components/CalEmbed";

export const ease = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease }}>
      {children}
    </MotionConfig>
  );
}

// ── Page transitions ─────────────────────────────────────────────────────────
// Used by src/app/template.tsx, which Next.js re-mounts on every navigation.
// The very first page load renders without an entrance (initial={false}) so
// the static HTML is never hidden before hydration; client-side route changes
// fade/slide in.
let hasNavigated = false;

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const animateIn = hasNavigated;
  useEffect(() => {
    hasNavigated = true;
  }, []);
  return (
    <motion.div
      key={pathname}
      initial={animateIn ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease }}
      style={{ width: "100%", display: "flex", justifyContent: "center", minWidth: 0 }}
    >
      {children}
    </motion.div>
  );
}

// ── Scroll-in reveals ────────────────────────────────────────────────────────
type DivProps = Omit<HTMLMotionProps<"div">, "children"> & { children?: ReactNode };

export function Reveal({ children, delay = 0, y = 20, ...rest }: DivProps & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};
const staggerChild = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

export function Stagger({ children, as = "div", ...rest }: DivProps & { as?: "div" | "ul" | "ol" }) {
  const Comp = as === "ul" ? motion.ul : as === "ol" ? motion.ol : motion.div;
  return (
    <Comp
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={staggerParent}
      {...(rest as object)}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, as = "div", ...rest }: DivProps & { as?: "div" | "li" | "article" }) {
  const Comp = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  return (
    <Comp variants={staggerChild} {...(rest as object)}>
      {children}
    </Comp>
  );
}

// ── Hero entrance (plays on load, not on scroll) ─────────────────────────────
export function HeroSequence({ children, ...rest }: DivProps) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function HeroItem({ children, ...rest }: DivProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

// ── Hover / tap ──────────────────────────────────────────────────────────────
/** Card wrapper: lifts 4px on hover, presses slightly on tap. */
export function HoverCard({ children, ...rest }: DivProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.995 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

const MotionLink = motion.create(Link);

type PillProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost";
  external?: boolean;
  className?: string;
  "aria-label"?: string;
  /** Open the Cal.com booking popup on click (needs <CalEmbed /> in the layout). */
  calPopup?: boolean;
};

/** Cyber pill button with hover lift and tap press. */
export function PillButton({ href, children, variant = "solid", external, className, "aria-label": ariaLabel, calPopup }: PillProps) {
  const cls = `cy-pill ${variant === "solid" ? "cy-pill-solid" : "cy-pill-ghost"} ${className ?? ""}`;
  const motionProps = {
    whileHover: { y: -2 },
    whileTap: { scale: 0.96 },
    transition: { type: "spring" as const, stiffness: 500, damping: 30 },
  };
  if (external || href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <motion.a
        href={href}
        className={cls}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(calPopup ? { ...CAL_TRIGGER_PROPS, onClick: onCalTriggerClick } : {})}
        aria-label={ariaLabel}
        {...motionProps}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <MotionLink href={href} className={cls} aria-label={ariaLabel} {...motionProps}>
      {children}
    </MotionLink>
  );
}
