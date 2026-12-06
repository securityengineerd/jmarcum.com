import Link from "next/link";
import { Icon } from "@once-ui-system/core";
import { iconLabels, type IconName } from "@/resources/icons";
import type { Metadata } from "@/utils/utils";
import { galleryShots } from "@/utils/shots";
import { HoverCard } from "./motion";
import { ProjectShots } from "./ProjectShots";
import { ProjectSlider } from "./ProjectSlider";
import { ProjectVisual } from "./ProjectVisual";

/** Glass project card in the cyber style (title and tagline on top, then screenshot/gallery, details below). */
export function ProjectCard({
  slug,
  metadata,
  priority,
  compact,
}: {
  slug: string;
  metadata: Metadata;
  priority?: boolean;
  compact?: boolean;
}) {
  const href = `/work/${slug}`;
  const showSubtitle = metadata.subtitle && metadata.subtitle !== metadata.status;
  const shots = galleryShots(metadata);
  // Stable autoplay stagger so two cards on one page don't advance in lockstep.
  let autoplayOffset = 0;
  for (let i = 0; i < slug.length; i++) autoplayOffset = (autoplayOffset + slug.charCodeAt(i) * (i + 1)) % 1800;
  return (
    <HoverCard className="cy-card glass">
      <div className="cy-card-head">
        <div className="cy-card-titlerow">
          <h3 className="cy-card-title">
            {metadata.icon && (
              <span className="cy-icon-badge">
                <Icon name={metadata.icon as IconName} size="xs" />
              </span>
            )}
            <Link href={href} className="cy-card-link">
              {metadata.title}
            </Link>
          </h3>
          {metadata.status && <span className="cy-status">{metadata.status}</span>}
        </div>
        {showSubtitle && <p className="cy-card-tagline">{metadata.subtitle}</p>}
      </div>
      <div className="cy-card-media">
        {shots.length >= 2 ? (
          <ProjectSlider
            shots={shots}
            label={metadata.title}
            eager={priority}
            compact
            aspect={metadata.aspect}
            autoplayOffset={autoplayOffset}
          />
        ) : shots.length > 0 ? (
          <ProjectShots shots={shots} label={metadata.title} eager={priority} aspect={metadata.aspect} />
        ) : (
          <ProjectVisual slug={slug} title={metadata.title} icon={metadata.icon} />
        )}
      </div>
      <div className="cy-card-body">
        {metadata.includes && <p className="cy-card-includes">{metadata.includes}</p>}
        {!compact && metadata.summary && <p className="cy-card-summary">{metadata.summary}</p>}
        {!compact && metadata.features.length > 0 && (
          <ul className="cy-bullets">
            {metadata.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        <div className="cy-card-foot">
          {metadata.stack.length > 0 ? (
            <ul className="cy-stack" aria-label="Built with">
              {metadata.stack.map((s) => (
                <li key={s} title={iconLabels[s as IconName] ?? s}>
                  <Icon name={s as IconName} size="xs" aria-label={iconLabels[s as IconName] ?? s} />
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}
          <Link href={href} className="cy-more">
            View project <Icon name="arrowRight" size="xs" />
          </Link>
        </div>
      </div>
    </HoverCard>
  );
}
