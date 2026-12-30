"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

import { routes, person, about, blog, work, services, gallery, home } from "@/resources";
import { PillButton } from "./cyber/motion";
import styles from "./Header.module.scss";

const talkHref = home.availability.booking?.href ?? "/#contact";

// Pages in the menu, in order. A page shows when its route is enabled in
// src/resources/once-ui.config.ts.
const navItems: { href: keyof typeof routes; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/career", label: about.label },
  { href: "/work", label: work.label },
  { href: "/services", label: services.label },
  { href: "/blog", label: blog.label },
  { href: "/gallery", label: gallery.label },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

/**
 * Fixed top bar in the cyber style: JM monogram, uppercase tracked links with
 * a sliding active indicator (motion layoutId), and a "Let's talk" pill.
 */
export const Header = () => {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${styles.bar} ${scrolled ? styles.scrolled : ""}`}>
      <nav className={styles.inner} aria-label="Primary">
        <Link href="/" className={styles.brand} aria-label={`${person.name} — home`}>
          <span className={styles.monogram}>
            {person.firstName[0]}
            {person.lastName[0]}
          </span>
          <span className={styles.brandName}>{person.name}</span>
        </Link>

        <ul className={styles.links}>
          {navItems
            .filter((item) => routes[item.href])
            .map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.link} ${active ? styles.active : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className={styles.indicator}
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                    <span className={styles.linkText}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
        </ul>

        <div className={styles.cta}>
          <PillButton href={talkHref} className={styles.talk} calPopup>
            Let’s talk
          </PillButton>
        </div>
      </nav>
    </header>
  );
};
