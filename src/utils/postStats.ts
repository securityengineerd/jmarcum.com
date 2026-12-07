// Pure string helpers (no fs), so client bundles can import them safely.

/** Remove fenced code blocks (``` or ~~~) so prose analysis ignores them. */
function stripFences(source: string): { prose: string; code: string } {
  const prose: string[] = [];
  const code: string[] = [];
  let fence: string | null = null;
  for (const line of source.split(/\r?\n/)) {
    const m = line.match(/^\s*(```+|~~~+)/);
    if (m) {
      if (fence === null) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
      continue;
    }
    (fence === null ? prose : code).push(line);
  }
  return { prose: prose.join("\n"), code: code.join("\n") };
}

/**
 * Facts about a post computed from its MDX body:
 *  - sections: number of `##` (h2) headings outside code blocks, minimum 1
 *  - readingMinutes: prose words at 220 wpm plus code at 60 tokens/min, minimum 1
 */
export function getPostStats(content: string): { sections: number; readingMinutes: number } {
  const { prose, code } = stripFences(content);
  const sections = prose.split("\n").filter((line) => /^##\s+\S/.test(line)).length;
  const words = prose
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_>#\[\]()|-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  const codeTokens = code.split(/\s+/).filter(Boolean).length;
  const minutes = words / 220 + codeTokens / 60;
  return { sections: Math.max(1, sections), readingMinutes: Math.max(1, Math.round(minutes)) };
}
