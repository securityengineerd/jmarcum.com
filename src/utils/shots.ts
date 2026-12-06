import type { Metadata, Shot } from "@/utils/utils";

/** Project-level shots plus unique module shots, in display order. */
export function galleryShots(metadata: Pick<Metadata, "shots" | "modules">): Shot[] {
  const seen = new Set<string>();
  const out: Shot[] = [];
  for (const shot of [...metadata.shots, ...metadata.modules.flatMap((m) => m.shots)]) {
    if (seen.has(shot.jpg)) continue;
    seen.add(shot.jpg);
    out.push(shot);
  }
  return out;
}
