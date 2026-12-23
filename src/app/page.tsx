import Link from "next/link";
import { Icon, Meta } from "@once-ui-system/core";
import {
  home,
  about,
  person,
  baseURL,
  work,
  blog,
  featuredContent,
  recentPosts,
} from "@/resources";
import { getProjects, getBlogPosts } from "@/utils/utils";
import { JsonLd } from "@/components";
import { homeGraph } from "@/utils/structuredData";
import {
  ContactCTA,
  Headshot,
  HeadlineQuotes,
  HeroItem,
  HeroSequence,
  PillButton,
  PostCard,
  ProjectCard,
  Reveal,
  SectionHeading,
  Sparkle,
  SpecialtyStrip,
  Stagger,
  StaggerItem,
  Stats,
} from "@/components/cyber";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    image: home.image,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Home() {
  // Home features Forge, Event Horizon and AutoFire by slug so
  // SnapPass Pro (order 3, a modified upstream project) is skipped.
  // /work lists every project.
  const featuredSlugs = ["forge", "event-horizon", "autofire"] as const;
  const projects = getProjects();
  // Home previews the newest blog posts; /blog lists all of them.
  const latestPosts = getBlogPosts().slice(0, recentPosts.limit);
  const featured = featuredSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project));
  return (
    <div className="cy-page">
      <JsonLd
        id="schema-home"
        data={homeGraph({
          path: home.path,
          title: home.title,
          description: home.description,
          image: home.image,
        })}
      />

      <section>
        <HeroSequence className="cy-hero">
          <div style={{ minWidth: 0 }}>
            <HeroItem>
              <p className="section-kicker">{home.eyebrow}</p>
            </HeroItem>
            <HeroItem>
              <h1 className="cy-sr-only">
                {person.name} — {home.headlineLines.join(" · ")}
              </h1>
              <HeadlineQuotes />
            </HeroItem>
            <HeroItem>
              <p className="cy-hero-tagline">{home.tagline}</p>
            </HeroItem>
            <HeroItem>
              <SpecialtyStrip />
            </HeroItem>
            <HeroItem className="cy-actions">
              <PillButton href={work.path}>View projects</PillButton>
              <PillButton href={about.path} variant="ghost">
                Career &amp; experience
              </PillButton>
            </HeroItem>
          </div>
          <HeroItem className="cy-hero-side">
            <div className="cy-hero-portrait">
              <Headshot />
              <Sparkle className="cy-sparkle" />
            </div>
            <div className="cy-availability">
              <p className="section-kicker">{home.availability.kicker}</p>
              <p className="font-display cy-availability-highlight">{home.availability.highlight}</p>
              {home.availability.booking && (
                <PillButton
                  href={home.availability.booking.href}
                  variant="ghost"
                  className="cy-availability-book"
                >
                  <Icon name="calendar" size="xs" />
                  {home.availability.booking.label}
                </PillButton>
              )}
            </div>
          </HeroItem>
        </HeroSequence>
        <div style={{ marginTop: "2.5rem" }}>
          <Stats />
        </div>
      </section>

      <section aria-labelledby="featured-projects">
        <SectionHeading
          id="featured-projects"
          title={work.kicker}
          intro={work.intro}
        />
        <Stagger className="cy-grid cy-grid-featured">
          {featured.map((p, i) => (
            <StaggerItem key={p.slug}>
              <ProjectCard slug={p.slug} metadata={p.metadata} priority={i < 2} />
            </StaggerItem>
          ))}
        </Stagger>
        <div style={{ marginTop: "1.75rem", display: "flex", justifyContent: "center" }}>
          <Link href={work.path} className="cy-more">
            All projects <Icon name="arrowRight" size="xs" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="featured-content">
        <SectionHeading
          id="featured-content"
          kicker={featuredContent.kicker}
          title={featuredContent.title}
        />
        <Reveal className="cy-featured-content glass">
          <div className="cy-featured-content-body">
            <div className="cy-featured-content-main">
              <span className="cy-icon-badge cy-icon-badge-lg" aria-hidden="true">
                <Icon name="rocket" size="s" />
              </span>
              <p className="cy-featured-content-text">
                {featuredContent.lead}{" "}
                <a
                  href={featuredContent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cy-featured-content-link"
                >
                  {featuredContent.url}
                </a>
                . {featuredContent.trail}
              </p>
            </div>
            <PillButton
              href={featuredContent.url}
              external
              aria-label="Visit SnapPro at https://snappro.app (opens in a new tab)"
            >
              {featuredContent.cta} <Icon name="arrowUpRight" size="xs" />
            </PillButton>
          </div>
          <a
            href={featuredContent.url}
            target="_blank"
            rel="noopener noreferrer"
            className="cy-featured-content-shot"
            aria-label="Visit SnapPro at https://snappro.app (opens in a new tab)"
          >
            <img
              src={featuredContent.image}
              alt={featuredContent.imageAlt}
              width={749}
              height={908}
              loading="lazy"
              decoding="async"
            />
          </a>
        </Reveal>
      </section>

      {latestPosts.length > 0 && (
        <section aria-labelledby="recent-posts">
          <SectionHeading id="recent-posts" kicker={recentPosts.kicker} title={recentPosts.title} />
          <Stagger className="cy-story-grid">
            {latestPosts.map((post, index) => (
              <StaggerItem key={post.slug} className="cy-story-item">
                <PostCard
                  slug={post.slug}
                  metadata={post.metadata}
                  content={post.content}
                  index={index}
                  headingLevel={3}
                />
              </StaggerItem>
            ))}
          </Stagger>
          <div style={{ marginTop: "1.75rem", display: "flex", justifyContent: "center" }}>
            <Link href={blog.path} className="cy-more">
              {recentPosts.more} <Icon name="arrowRight" size="xs" />
            </Link>
          </div>
        </section>
      )}

      <ContactCTA />
    </div>
  );
}
