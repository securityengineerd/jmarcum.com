import Link from "next/link";
import type { Metadata } from "@/utils/utils";
import { formatDate } from "@/utils/formatDate";
import { HoverCard } from "./motion";

function postTag(tag: Metadata["tag"] | unknown): string | undefined {
  if (typeof tag === "string" && tag.trim()) return tag;
  if (Array.isArray(tag) && typeof tag[0] === "string" && tag[0].trim()) return tag[0];
  return undefined;
}

/** Glass blog-post card in the cyber style (tag, date, title and summary). */
export function PostCard({
  slug,
  metadata,
}: {
  slug: string;
  metadata: Metadata;
}) {
  const href = `/blog/${slug}`;
  const tag = postTag(metadata.tag);
  return (
    <HoverCard className="cy-card cy-post-card glass">
      <div className="cy-card-head">
        <div className="cy-post-meta">
          {tag && <span className="cy-status">{tag}</span>}
          {metadata.publishedAt && (
            <time className="cy-post-date" dateTime={metadata.publishedAt}>
              {formatDate(metadata.publishedAt)}
            </time>
          )}
        </div>
        <h2 className="cy-card-title">
          <Link href={href} className="cy-card-link">
            {metadata.title}
          </Link>
        </h2>
      </div>
      <div className="cy-card-body">
        {metadata.summary && <p className="cy-card-summary">{metadata.summary}</p>}
        <p className="cy-post-more">
          <Link href={href} className="cy-card-link">
            Read the post
          </Link>
        </p>
      </div>
    </HoverCard>
  );
}
