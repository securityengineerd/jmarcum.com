import { iconLibrary, iconLabels, type IconName } from "@/resources/icons";

/** Alternate frontmatter spellings that should resolve to a known icon id. */
const aliases: Record<string, IconName> = {
  cf: "cloudflare",
  rhel: "redhat",
  "red-hat": "redhat",
  "red hat": "redhat",
  "gnu-bash": "bash",
  gnubash: "bash",
  shell: "bash",
};

export function isIconName(id: string): id is IconName {
  return Object.hasOwn(iconLibrary, id);
}

/**
 * Turn a post's `tech` frontmatter into known icon ids.
 * Unknown names are skipped so a typo never breaks the card.
 */
export function resolveTech(ids: unknown): IconName[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<IconName>();
  const out: IconName[] = [];
  for (const raw of ids) {
    if (typeof raw !== "string") continue;
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    const mapped = aliases[key] ?? key;
    if (!isIconName(mapped) || seen.has(mapped)) continue;
    seen.add(mapped);
    out.push(mapped);
  }
  return out;
}

export function techLabel(id: IconName): string {
  return iconLabels[id] ?? id;
}
