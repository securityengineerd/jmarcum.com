"use client";

/**
 * Cursor-following spotlight for the blog bento grid.
 *
 * A lightweight pointer tracker sets CSS variables on each card:
 *   --spot-x / --spot-y  cursor position inside the card
 *   --spot-proximity     0–1, how close the pointer is (neighbour glow)
 *   --spot-rx / --spot-ry  subtle 3D tilt while the pointer is over the card
 *
 * All visuals live in CSS. Prefers-reduced-motion and coarse pointers skip
 * the follow/tilt and leave a static hover/focus glow.
 */
import { useCallback, useRef, type PointerEvent, type ReactNode } from "react";

function reduceMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function finePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function SpotlightGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  const resetCards = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    for (const card of root.querySelectorAll<HTMLElement>("[data-spotlight-card]")) {
      card.style.setProperty("--spot-proximity", "0");
      card.style.setProperty("--spot-rx", "0deg");
      card.style.setProperty("--spot-ry", "0deg");
    }
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    if (reduceMotion() || !finePointer()) return;
    const root = rootRef.current;
    if (!root) return;

    for (const card of root.querySelectorAll<HTMLElement>("[data-spotlight-card]")) {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--spot-x", `${x}px`);
      card.style.setProperty("--spot-y", `${y}px`);

      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / 200);
      card.style.setProperty("--spot-proximity", proximity.toFixed(3));

      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (inside && rect.width > 0 && rect.height > 0) {
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        card.style.setProperty("--spot-rx", `${(-py * 6).toFixed(2)}deg`);
        card.style.setProperty("--spot-ry", `${(px * 6).toFixed(2)}deg`);
      } else {
        card.style.setProperty("--spot-rx", "0deg");
        card.style.setProperty("--spot-ry", "0deg");
      }
    }
  }, []);

  return (
    <div
      ref={rootRef}
      className={["cy-bento-root", className].filter(Boolean).join(" ")}
      onPointerMove={onPointerMove}
      onPointerLeave={resetCards}
      onPointerCancel={resetCards}
    >
      {children}
    </div>
  );
}

export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-spotlight-card className={className}>
      {children}
    </div>
  );
}
