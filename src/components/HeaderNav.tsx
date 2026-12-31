"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { HiBars3, HiChevronDown, HiChevronRight, HiXMark } from "react-icons/hi2";

import { CAL_TRIGGER_PROPS, onCalTriggerClick } from "@/components/CalEmbed";
import { Icon } from "@/components/Icon";
import {
  routes,
  person,
  about,
  blog,
  work,
  services,
  gallery,
  home,
  recentPosts,
} from "@/resources";
import type { IconName } from "@/resources/icons";
import { serviceAnchor } from "@/utils/serviceAnchor";
import styles from "./Header.module.scss";

const talkHref = home.availability.booking?.href ?? "/#contact";
const MOBILE_BREAKPOINT = 1024;
const CLOSE_DELAY_MS = 180;

type NavLink = { slug: string; title: string };
type MegaId = "services" | "projects" | "blog";
type MegaLink = { href: string; title: string; icon?: IconName };

const navItems: { href: keyof typeof routes; label: string; mega?: MegaId }[] = [
  { href: "/", label: "Home" },
  { href: "/services", label: services.label, mega: "services" },
  { href: "/career", label: about.label },
  { href: "/work", label: work.label, mega: "projects" },
  { href: "/blog", label: blog.label, mega: "blog" },
  { href: "/gallery", label: gallery.label },
];

const megaCopy: Record<
  MegaId,
  { label: string; description?: string; moreHref: string; moreLabel: string }
> = {
  services: {
    label: services.kicker,
    description:
      "Fixed-scope packages for architecture, detection, AI tooling, and hardening.",
    moreHref: "/services/",
    moreLabel: "View services",
  },
  projects: {
    label: work.kicker,
    description: work.intro,
    moreHref: "/work/",
    moreLabel: "All projects",
  },
  blog: {
    label: blog.kicker,
    description: blog.intro,
    moreHref: "/blog/",
    moreLabel: recentPosts.more,
  },
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

function visibleNavItems() {
  return navItems.filter((item) => routes[item.href]);
}

function TalkLink({
  className,
  onNavigate,
}: {
  className: string;
  onNavigate?: () => void;
}) {
  return (
    <a
      href={talkHref}
      className={className}
      {...CAL_TRIGGER_PROPS}
      onClick={(event) => {
        onCalTriggerClick(event);
        onNavigate?.();
      }}
    >
      Let’s talk
      <HiChevronRight className={styles.talkIcon} aria-hidden />
    </a>
  );
}

function MenuArrow() {
  return (
    <span className={styles.menuArrow} aria-hidden>
      <HiChevronRight />
    </span>
  );
}

/**
 * Full-width top bar: brand left, centered page links, booking CTA on the
 * right. Desktop Services / Projects / Blog open a shared mega panel.
 * Below 1024px the links collapse into a full-height sheet.
 */
export function HeaderNav({
  projects,
  posts,
}: {
  projects: NavLink[];
  posts: NavLink[];
}) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<MegaId | null>(null);
  const [mobileGroups, setMobileGroups] = useState<MegaId[]>([]);
  const menuId = useId();
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number>(0);
  const triggerRefs = useRef<Partial<Record<MegaId, HTMLAnchorElement | null>>>({});
  const items = visibleNavItems();

  const closeMenu = useCallback(() => setOpen(false), []);
  const closeMega = useCallback(() => setMega(null), []);

  const cancelClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
  }, []);

  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(null), CLOSE_DELAY_MS);
  }, []);

  const openMega = useCallback(
    (id: MegaId) => {
      cancelClose();
      setMega(id);
    },
    [cancelClose],
  );

  const megaLinks = useCallback(
    (id: MegaId): MegaLink[] => {
      if (id === "services") {
        return services.items.map((item) => ({
          href: `/services/#${serviceAnchor(item.title)}`,
          title: item.title,
          icon: "icon" in item && typeof item.icon === "string" ? (item.icon as IconName) : undefined,
        }));
      }
      if (id === "projects") {
        return projects.map((project) => ({
          href: `/work/${project.slug}/`,
          title: project.title,
        }));
      }
      return posts.map((post) => ({
        href: `/blog/${post.slug}/`,
        title: post.title,
      }));
    },
    [projects, posts],
  );

  useEffect(() => {
    closeMenu();
    closeMega();
    setMobileGroups([]);
  }, [pathname, closeMenu, closeMega]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > MOBILE_BREAKPOINT) {
        closeMenu();
        setMobileGroups([]);
      } else {
        closeMega();
      }
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [closeMenu, closeMega]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    return () => window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (!mega) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const trigger = triggerRefs.current[mega];
      closeMega();
      trigger?.focus();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) closeMega();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mega, closeMega]);

  useEffect(() => {
    if (!open) return;

    const sheet = sheetRef.current;
    const toggle = toggleRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusables = () => {
      const nodes: HTMLElement[] = [];
      if (toggle) nodes.push(toggle);
      if (sheet) {
        nodes.push(
          ...sheet.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
      }
      return nodes;
    };

    const firstInSheet = sheet?.querySelector<HTMLElement>("a[href], button:not([disabled])");
    firstInSheet?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = focusables();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, closeMenu, mobileGroups]);

  const copy = mega ? megaCopy[mega] : null;
  const links = mega ? megaLinks(mega) : [];
  const explore = [
    routes["/career"] ? { href: about.path, label: about.label } : null,
    routes["/work"] ? { href: work.path, label: work.label } : null,
    routes["/blog"] ? { href: blog.path, label: blog.label } : null,
    routes["/services"] ? { href: services.path, label: services.label } : null,
  ].filter((item): item is { href: string; label: string } => item !== null);

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.bar} ${mega ? styles.barOpen : ""}`}
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
        onBlur={(event) => {
          if (!headerRef.current?.contains(event.relatedTarget as Node)) {
            closeMega();
          }
        }}
      >
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label={`${person.name} — home`}>
            <img
              className={styles.brandMark}
              src="/images/joshua-marcum-signature.png"
              alt=""
              width={647}
              height={151}
            />
          </Link>

          <nav className={styles.desktopNav} aria-label="Primary">
            <ul className={styles.links}>
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                if (!item.mega) {
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`${styles.link} ${active ? styles.active : ""}`}
                        aria-current={active ? "page" : undefined}
                        onMouseEnter={closeMega}
                        onFocus={closeMega}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                }

                const expanded = mega === item.mega;
                return (
                  <li key={item.href}>
                    <Link
                      ref={(node) => {
                        triggerRefs.current[item.mega!] = node;
                      }}
                      href={item.href}
                      className={`${styles.link} ${styles.trigger} ${active ? styles.active : ""} ${
                        expanded ? styles.pill : ""
                      }`}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={expanded}
                      aria-haspopup="true"
                      aria-controls={panelId}
                      onMouseEnter={() => openMega(item.mega!)}
                      onFocus={() => openMega(item.mega!)}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowDown") return;
                        event.preventDefault();
                        openMega(item.mega!);
                        requestAnimationFrame(() => {
                          document
                            .getElementById(panelId)
                            ?.querySelector<HTMLElement>("a[href]")
                            ?.focus();
                        });
                      }}
                    >
                      {item.label}
                      <HiChevronDown
                        className={`${styles.chevron} ${expanded ? styles.chevronOpen : ""}`}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.actions}>
            <TalkLink className={`${styles.talk} ${styles.talkDesktop}`} />
            <button
              ref={toggleRef}
              type="button"
              className={styles.menuToggle}
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <HiXMark aria-hidden /> : <HiBars3 aria-hidden />}
            </button>
          </div>
        </div>

        <div
          id={panelId}
          className={`${styles.panel} ${mega ? styles.panelOpen : ""}`}
          role="region"
          aria-label={copy ? copy.label : "Site"}
          aria-hidden={!mega}
          inert={!mega}
        >
          <div className={styles.panelClip}>
            {copy && mega && (
              <div className={styles.panelInner}>
                <div className={styles.panelLead}>
                  <div>
                    <p className={styles.panelKicker}>{copy.label}</p>
                    {copy.description && <p className={styles.panelDesc}>{copy.description}</p>}
                  </div>
                  <Link href={copy.moreHref} className={styles.panelAction} onClick={closeMega}>
                    <MenuArrow />
                    {copy.moreLabel}
                  </Link>
                </div>

                <div className={styles.panelMain}>
                  {mega === "services" ? (
                    <ul className={styles.panelGrid}>
                      {links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className={styles.panelService} onClick={closeMega}>
                            {link.icon && (
                              <Icon name={link.icon} size="s" className={styles.panelServiceIcon} />
                            )}
                            <span>{link.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className={styles.panelList}>
                      {links.map((link) => (
                        <li key={`${link.href}-${link.title}`}>
                          <Link href={link.href} className={styles.panelLink} onClick={closeMega}>
                            <MenuArrow />
                            {link.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <aside className={styles.panelAside}>
                  <p className={styles.panelKicker}>Explore</p>
                  <ul className={styles.panelList}>
                    {explore.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className={styles.panelLink} onClick={closeMega}>
                          <MenuArrow />
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className={styles.panelAsideFoot}>
                    <p className={styles.panelKicker}>{home.availability.kicker}</p>
                    <p className={styles.panelHighlight}>{home.availability.highlight}</p>
                    <TalkLink
                      className={`${styles.talk} ${styles.talkPanel}`}
                      onNavigate={closeMega}
                    />
                  </div>
                </aside>
              </div>
            )}
          </div>
        </div>
      </header>

      <div
        ref={sheetRef}
        id={menuId}
        className={`${styles.sheet} ${open ? styles.sheetOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        inert={!open}
      >
        <nav className={styles.sheetInner} aria-label="Primary">
          <ul className={styles.mobileLinks}>
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              if (!item.mega) {
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`${styles.mobileLink} ${active ? styles.active : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const expanded = mobileGroups.includes(item.mega);
              const groupId = `${menuId}-${item.mega}`;
              return (
                <li key={item.href} className={styles.mobileGroup}>
                  <div className={styles.mobileRow}>
                    <Link
                      href={item.href}
                      className={`${styles.mobileLink} ${active ? styles.active : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className={styles.mobileExpand}
                      aria-expanded={expanded}
                      aria-controls={groupId}
                      aria-label={item.label}
                      onClick={() =>
                        setMobileGroups((current) =>
                          current.includes(item.mega!)
                            ? current.filter((id) => id !== item.mega)
                            : [...current, item.mega!],
                        )
                      }
                    >
                      <HiChevronDown
                        className={`${styles.mobileChevron} ${expanded ? styles.mobileChevronOpen : ""}`}
                        aria-hidden
                      />
                    </button>
                  </div>
                  {expanded && (
                    <ul id={groupId} className={styles.mobileChildren}>
                      {megaLinks(item.mega).map((link) => (
                        <li key={`${link.href}-${link.title}`}>
                          <Link
                            href={link.href}
                            className={styles.mobileChild}
                            onClick={closeMenu}
                          >
                            {link.icon && <Icon name={link.icon} size="xs" aria-hidden />}
                            {link.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <TalkLink
            className={`${styles.talk} ${styles.talkMobile}`}
            onNavigate={closeMenu}
          />
        </nav>
      </div>
    </>
  );
}
