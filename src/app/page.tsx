import Link from "next/link";
import { Icon, Meta, Schema } from "@once-ui-system/core";
import { home, about, person, baseURL, work } from "@/resources";
import { getProjects } from "@/utils/utils";
import {
  ContactCTA,
  Headshot,
  HeadlineQuotes,
  HeroItem,
  HeroSequence,
  PillButton,
  ProjectCard,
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
  // Home features Master Forge, Event Horizon and AutoFire by slug so
  // SnapPass Pro (order 3, a modified upstream project) is skipped.
  // /work lists every project.
  const featuredSlugs = ["masterforge", "event-horizon", "autofire"] as const;
  const projects = getProjects();
  const featured = featuredSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project));
  return (
    <div className="cy-page">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={home.image}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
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
                About &amp; experience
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
          kicker={work.kicker}
          title="Featured tools"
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

      <ContactCTA />
    </div>
  );
}
