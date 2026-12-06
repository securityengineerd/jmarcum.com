import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjects, type Metadata as ProjectMeta, type Shot } from "@/utils/utils";
import { Icon, Meta, Schema } from "@once-ui-system/core";
import { baseURL, about, person, work } from "@/resources";
import { iconLabels, type IconName } from "@/resources/icons";
import { ScrollToHash, CustomMDX } from "@/components";
import {
  ContactCTA,
  ProjectSlider,
  HeroItem,
  HeroSequence,
  ProjectCard,
  ProjectModules,
  ProjectShots,
  ProjectVisual,
  Reveal,
  SectionHeading,
  Stagger,
  StaggerItem,
} from "@/components/cyber";
import { Metadata } from "next";

/** Hero gallery: project shots plus unique module shots so coverflow can show. */
function galleryShots(metadata: ProjectMeta): Shot[] {
  const seen = new Set<string>();
  const out: Shot[] = [];
  for (const shot of [...metadata.shots, ...metadata.modules.flatMap((m) => m.shots)]) {
    if (seen.has(shot.jpg)) continue;
    seen.add(shot.jpg);
    out.push(shot);
  }
  return out;
}

// Static export: only the slugs returned below are built; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return getProjects().map((post) => ({ slug: post.slug }));
}

function findProject(slug: string | string[]) {
  const slugPath = Array.isArray(slug) ? slug.join("/") : slug || "";
  return getProjects().find((post) => post.slug === slugPath);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const post = findProject((await params).slug);
  if (!post) return {};

  const metadata = Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL: baseURL,
    image: post.metadata.image || post.metadata.images[0] || "/images/og/work.png",
    path: `${work.path}/${post.slug}`,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default async function Project({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}) {
  const post = findProject((await params).slug);
  if (!post) notFound();

  const { metadata } = post;
  const heroShots = galleryShots(metadata);
  const related = getProjects()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  return (
    <div className="cy-page">
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        path={`${work.path}/${post.slug}`}
        title={metadata.title}
        description={metadata.summary}
        datePublished={metadata.publishedAt}
        dateModified={metadata.publishedAt}
        image={metadata.image || metadata.images[0] || "/images/og/work.png"}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <article className="cy-project">
        <HeroSequence className="cy-project-head">
          <HeroItem>
            <Link href={work.path} className="cy-back">
              <Icon name="chevronLeft" size="xs" /> {work.label}
            </Link>
          </HeroItem>
          {metadata.status && (
            <HeroItem>
              <span className="cy-status">{metadata.status}</span>
            </HeroItem>
          )}
          <HeroItem>
            <h1 className="font-display metal-text cy-h cy-h-xl">{metadata.title}</h1>
          </HeroItem>
          {metadata.subtitle && metadata.subtitle !== metadata.status && (
            <HeroItem>
              <p className="cy-project-tagline">{metadata.subtitle}</p>
            </HeroItem>
          )}
        </HeroSequence>

        <Reveal className="cy-project-media glass" delay={0.15}>
          {heroShots.length >= 2 ? (
            <ProjectSlider shots={heroShots} label={metadata.title} eager />
          ) : heroShots.length > 0 ? (
            <ProjectShots shots={heroShots} label={metadata.title} eager aspect={metadata.aspect} />
          ) : (
            <ProjectVisual slug={post.slug} title={metadata.title} icon={metadata.icon} />
          )}
        </Reveal>

        <div className={`cy-project-body${metadata.stack.length === 0 ? " is-solo" : ""}`}>
          <Reveal className="cy-article">
            <CustomMDX source={post.content} />
          </Reveal>
          {metadata.stack.length > 0 && (
            <Reveal className="cy-project-side glass" delay={0.1}>
              <p className="section-kicker">Built with</p>
              <ul className="cy-skill-tags">
                {metadata.stack.map((s) => (
                  <li key={s}>
                    <Icon name={s as IconName} size="xs" />
                    {iconLabels[s as IconName] ?? s}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        {metadata.modules.length > 0 && <ProjectModules modules={metadata.modules} />}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related">
          <SectionHeading id="related" kicker={work.kicker} title="More tools" size="m" />
          <Stagger className="cy-grid">
            {related.map((p) => (
              <StaggerItem key={p.slug}>
                <ProjectCard slug={p.slug} metadata={p.metadata} compact />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <ContactCTA />
      <ScrollToHash />
    </div>
  );
}
