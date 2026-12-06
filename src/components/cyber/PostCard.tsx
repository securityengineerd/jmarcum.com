import Link from "next/link";
import type { Metadata } from "@/utils/utils";
import { formatDate } from "@/utils/formatDate";
import { SpotlightCard } from "./SpotlightGrid";
import { TechIcons } from "./TechIcons";

function postTag(tag: Metadata["tag"] | unknown): string | undefined {
  if (typeof tag === "string" && tag.trim()) return tag;
  if (Array.isArray(tag) && typeof tag[0] === "string" && tag[0].trim()) return tag[0];
  return undefined;
}

/** Bento blog-post card: tag, date, title, summary and technology icons. */
export function PostCard({
  slug,
  metadata,
  featured = false,
}: {
  slug: string;
  metadata: Metadata;
  featured?: boolean;
}) {
  const href = `/blog/${slug}`;
  const tag = postTag(metadata.tag);
  const classes = ["cy-bento-card", "glass", featured ? "cy-bento-card--featured" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <SpotlightCard className={classes}>
      <Link href={href} className="cy-bento-link">
        <div className="cy-bento-top">
          <div className="cy-post-meta">
            {tag && <span className="cy-status">{tag}</span>}
          </div>
          {metadata.publishedAt && (
            <time className="cy-post-date" dateTime={metadata.publishedAt}>
              {formatDate(metadata.publishedAt)}
            </time>
          )}
        </div>
        <div className="cy-bento-body">
          <h2 className="cy-bento-title">{metadata.title}</h2>
          {metadata.summary && <p className="cy-bento-summary">{metadata.summary}</p>}
          <div className="cy-bento-foot">
            <TechIcons ids={metadata.tech} className="cy-stack cy-post-tech" />
            <span className="cy-post-more">Read the post</span>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
}
