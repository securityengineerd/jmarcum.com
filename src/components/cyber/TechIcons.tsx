import { Icon } from "@once-ui-system/core";
import { resolveTech, techLabel } from "@/utils/tech";

/** Brand icons for the technologies listed on a blog post. */
export function TechIcons({
  ids,
  size = "xs",
  className,
}: {
  ids: unknown;
  size?: "xs" | "s" | "m";
  className?: string;
}) {
  const tech = resolveTech(ids);
  if (tech.length === 0) return null;
  return (
    <ul className={className ?? "cy-stack"} aria-label="Technologies">
      {tech.map((id) => {
        const label = techLabel(id);
        return (
          <li key={id} title={label}>
            <Icon name={id} size={size} aria-label={label} />
          </li>
        );
      })}
    </ul>
  );
}
