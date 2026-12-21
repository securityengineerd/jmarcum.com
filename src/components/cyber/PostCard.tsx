import Link from "next/link";
import type { Metadata } from "@/utils/utils";
import { getPostStats } from "@/utils/postStats";
import { resolveTech } from "@/utils/tech";
import { ShaderCanvas } from "./ShaderCanvas";
import { TechIcons } from "./TechIcons";

/** Most segments drawn in the bottom bar; the accessible name keeps the real count. */
const MAX_SEGMENTS = 16;

function shortDate(date: string): string {
  const d = new Date(date.includes("T") ? date : `${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Story-style blog card: the post's image (greyscale) or, without one, an
 * animated greyscale silk-gradient shader behind the post title, a date ·
 * reading-time line, the post's technology icons, and one progress segment per
 * section. The whole card is the link to the article.
 */
export function PostCard({
  slug,
  metadata,
  content,
  index = 0,
  headingLevel = 2,
}: {
  slug: string;
  metadata: Metadata;
  content: string;
  /** Position in the list; picks the colour palette and shader seed. */
  index?: number;
  headingLevel?: 2 | 3;
}) {
  const { sections, readingMinutes } = getPostStats(content);
  const date = metadata.publishedAt ? shortDate(metadata.publishedAt) : "";
  const meta = [date, `${readingMinutes} min read`].filter(Boolean).join(" · ");
  const segments = Math.min(sections, MAX_SEGMENTS);
  const palette = index % 3;
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const hasTech = resolveTech(metadata.tech).length > 0;
  const image = typeof metadata.image === "string" && metadata.image.trim() ? metadata.image : undefined;

  return (
    <Link
      href={`/blog/${slug}`}
      className={image ? "cy-story-card cy-story-card-image" : "cy-story-card"}
      data-palette={palette}
      aria-label={`${metadata.title}. ${meta}. ${sections} ${sections === 1 ? "section" : "sections"}.`}
    >
      {image ? (
        // Decorative: the card's accessible name already includes the title.
        <img className="cy-story-image" src={image} alt="" width={1280} height={720} loading="lazy" decoding="async" />
      ) : (
        <ShaderCanvas palette={palette} seed={index} />
      )}
      <span className="cy-story-scrim" aria-hidden="true" />
      <span className="cy-story-spacer" aria-hidden="true" />
      <span className="cy-story-text">
        <Heading className="cy-story-title">{metadata.title}</Heading>
        <span className="cy-story-meta">{meta}</span>
      </span>
      {hasTech && <TechIcons ids={metadata.tech} className="cy-stack cy-story-tech" />}
      <span className="cy-story-bars" aria-hidden="true">
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} className="cy-story-seg" style={{ ["--i" as string]: i }}>
            <span className="cy-story-fill" />
          </span>
        ))}
      </span>
    </Link>
  );
}
