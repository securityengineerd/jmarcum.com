import { notFound } from "next/navigation";
import Link from "next/link";
import { getBlogPosts } from "@/utils/utils";
import { Icon, Meta } from "@once-ui-system/core";
import { baseURL, blog } from "@/resources";
import { formatDate } from "@/utils/formatDate";
import { ScrollToHash, CustomMDX, JsonLd } from "@/components";
import { blogPostingGraph } from "@/utils/structuredData";
import { ContactCTA, HeroItem, HeroSequence, PostCard, Reveal, SectionHeading, Stagger, StaggerItem, TechIcons } from "@/components/cyber";
import { Metadata } from "next";

// Static export: only the slugs returned below are built; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

function findPost(slug: string | string[]) {
  const slugPath = Array.isArray(slug) ? slug.join("/") : slug || "";
  return getBlogPosts().find((post) => post.slug === slugPath);
}

function postTag(tag: unknown): string | undefined {
  if (typeof tag === "string" && tag.trim()) return tag;
  if (Array.isArray(tag) && typeof tag[0] === "string" && tag[0].trim()) return tag[0];
  return undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return {};

  const metadata = Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL: baseURL,
    image: post.metadata.image || "/images/og/home.png",
    path: `${blog.path}/${post.slug}`,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return {
    ...metadata,
    alternates: { canonical: metadata.openGraph.url },
    openGraph: { ...metadata.openGraph, type: "article", publishedTime: post.metadata.publishedAt },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}) {
  const post = findPost((await params).slug);
  if (!post) notFound();

  const { metadata } = post;
  const tag = postTag(metadata.tag);
  const related = getBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  return (
    <div className="cy-page">
      <JsonLd
        id={`schema-blog-${post.slug}`}
        data={blogPostingGraph({
          path: `${blog.path}/${post.slug}`,
          slugPath: `${blog.path}/${post.slug}`,
          title: metadata.title,
          description: metadata.summary,
          publishedAt: metadata.publishedAt,
          image: metadata.image || "/images/og/home.png",
          keywords: tag ? [tag] : undefined,
        })}
      />
      <article className="cy-project">
        <HeroSequence className="cy-project-head">
          <HeroItem>
            <Link href={blog.path} className="cy-back">
              <Icon name="chevronLeft" size="xs" /> {blog.label}
            </Link>
          </HeroItem>
          <HeroItem>
            <div className="cy-post-head-meta">
              {tag && <span className="cy-status">{tag}</span>}
              {metadata.publishedAt && (
                <time className="cy-post-date" dateTime={metadata.publishedAt}>
                  {formatDate(metadata.publishedAt)}
                </time>
              )}
            </div>
          </HeroItem>
          <HeroItem>
            <h1 className="font-display metal-text cy-h cy-h-l">{metadata.title}</h1>
          </HeroItem>
          {metadata.summary && (
            <HeroItem>
              <p className="cy-project-tagline">{metadata.summary}</p>
            </HeroItem>
          )}
          {metadata.tech.length > 0 && (
            <HeroItem>
              <TechIcons ids={metadata.tech} className="cy-stack cy-post-tech cy-post-tech-header" />
            </HeroItem>
          )}
        </HeroSequence>

        {metadata.image && (
          <Reveal className="cy-post-cover">
            <img src={metadata.image} alt="" width={1280} height={720} decoding="async" />
          </Reveal>
        )}

        <Reveal className="cy-article">
          <CustomMDX source={post.content} />
        </Reveal>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="more-posts">
          <SectionHeading id="more-posts" kicker={blog.kicker} title="More writing" size="m" />
          <Stagger className="cy-story-grid">
            {related.map((p, i) => (
              <StaggerItem key={p.slug} className="cy-story-item">
                <PostCard slug={p.slug} metadata={p.metadata} content={p.content} index={i + 1} headingLevel={3} />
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
