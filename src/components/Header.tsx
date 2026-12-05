"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

import { Line, Row, Text, ToggleButton } from "@once-ui-system/core";

import { routes, display, person, about, blog, work, gallery } from "@/resources";
import type { IconName } from "@/resources/icons";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.scss";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string; // Optionally allow locale, defaulting to 'en-GB'
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      };
      const timeString = new Intl.DateTimeFormat(locale, options).format(now);
      setCurrentTime(timeString);
    };

    updateTime();
    const intervalId = setInterval(updateTime, 10_000);

    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  return <>{currentTime}</>;
};

export default TimeDisplay;

// Pages in the menu, in order. A page shows when its route is enabled in
// src/resources/once-ui.config.ts; add a page here to give it a menu item.
const navItems: { href: keyof typeof routes; icon: IconName; label: string }[] = [
  { href: "/about", icon: "person", label: about.label },
  { href: "/work", icon: "grid", label: work.label },
  { href: "/blog", icon: "book", label: blog.label },
  { href: "/gallery", icon: "gallery", label: gallery.label },
];

/**
 * Fixed top navigation bar (all breakpoints). Upstream Magic Portfolio uses a
 * floating pill that moves to the bottom of the screen on mobile; this keeps
 * the same Once UI ToggleButtons but pins them to a full-width bar at the top.
 */
export const Header = () => {
  const pathname = usePathname() ?? "";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Row
      as="header"
      className={`${styles.bar} ${scrolled ? styles.scrolled : ""}`}
      position="fixed"
      top="0"
      left="0"
      zIndex={10}
      fillWidth
      horizontal="center"
      data-border="rounded"
    >
      <Row
        maxWidth="l"
        fillWidth
        paddingX="16"
        paddingY="8"
        gap="16"
        vertical="center"
        horizontal="between"
        s={{ paddingX: "8", gap: "8" }}
      >
        <Link href="/" className={styles.brand} aria-label={`${person.name} — home`}>
          <span className={styles.monogram}>{person.firstName[0]}{person.lastName[0]}</span>
          <Text variant="label-strong-m" onBackground="neutral-strong" className={styles.brandName}>
            {person.name}
          </Text>
        </Link>

        <Row gap="4" vertical="center" textVariant="body-default-s" suppressHydrationWarning>
          {routes["/"] && (
            <ToggleButton prefixIcon="home" href="/" aria-label="Home" selected={pathname === "/"} />
          )}
          {navItems.map(
            (item) =>
              routes[item.href] && (
                <Fragment key={item.href}>
                  <Row s={{ hide: true }}>
                    <ToggleButton
                      prefixIcon={item.icon}
                      href={item.href}
                      label={item.label}
                      selected={pathname.startsWith(item.href)}
                    />
                  </Row>
                  <Row hide s={{ hide: false }}>
                    <ToggleButton
                      prefixIcon={item.icon}
                      href={item.href}
                      aria-label={item.label}
                      selected={pathname.startsWith(item.href)}
                    />
                  </Row>
                </Fragment>
              ),
          )}
          {display.themeSwitcher && (
            <>
              <Line background="neutral-alpha-medium" vert maxHeight="24" />
              <ThemeToggle />
            </>
          )}
        </Row>

        <Row
          className={styles.meta}
          gap="12"
          vertical="center"
          horizontal="end"
          textVariant="body-default-s"
          onBackground="neutral-weak"
          m={{ hide: true }}
        >
          {display.location && <span>{person.locationLabel ?? person.location}</span>}
          {display.time && (
            <span className={styles.time}>
              <TimeDisplay timeZone={person.location} />
            </span>
          )}
        </Row>
      </Row>
    </Row>
  );
};
