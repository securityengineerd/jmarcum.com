import fs from "fs";
import path from "path";
import matter from "gray-matter";

type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

export type Shot = { webp: string; jpg: string; alt: string };

export type ProjectModule = {
  id: string;
  title: string;
  /** Shown once, e.g. "formerly EDLforge". */
  formerly?: string;
  /** Badge for this module only, e.g. "Coming soon". */
  status?: string;
  description?: string;
  features: string[];
  shots: Shot[];
  /** CSS aspect-ratio for this module's gallery, e.g. "960 / 991". */
  aspect?: string;
};


export type Metadata = {
  title: string;
  /** Sort position on the site (1 = first). */
  order: number;
  /** Badge text, e.g. "Coming soon" or "Homelab". Omit for no badge. */
  status?: string;
  /** Icon name from src/resources/icons.ts */
  icon?: string;
  /** Short feature bullets for the card and page. */
  features: string[];
  /** Icon names for the stack row. */
  stack: string[];
  /** Redacted screenshots (webp + jpg fallback). */
  shots: Shot[];
  /** Short card note, e.g. "Includes EDLforge and PK-Fidelity". */
  includes?: string;
  /** Named modules on a combined project page (each may have its own gallery). */
  modules: ProjectModule[];
  /** CSS aspect-ratio for this project's gallery, e.g. "960 / 991". */
  aspect?: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  /** Icon names from src/resources/icons.ts shown on the post card. */
  tech: string[];
  team: Team[];
  link?: string;
};

import { notFound } from "next/navigation";

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

function readMDXFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: Metadata = {
    title: data.title || "",
    order: typeof data.order === "number" ? data.order : 999,
    status: data.status || undefined,
    icon: data.icon || undefined,
    features: data.features || [],
    stack: data.stack || [],
    shots: data.shots || [],
    includes: data.includes || undefined,
    modules: data.modules || [],
    aspect: data.aspect || undefined,
    subtitle: data.subtitle || "",
    publishedAt: data.publishedAt,
    summary: data.summary || "",
    image: data.image || "",
    images: data.images || [],
    tag: data.tag || [],
    tech: Array.isArray(data.tech)
      ? data.tech.filter((t: unknown): t is string => typeof t === "string" && t.trim().length > 0)
      : [],
    team: data.team || [],
    link: data.link || "",
  };

  return { metadata, content };
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

/** Blog posts, newest first. */
export function getBlogPosts() {
  return getPosts(["src", "app", "blog", "posts"]).sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
}

/** Projects in display order (frontmatter `order`, then newest first). */
export function getProjects() {
  return getPosts(["src", "app", "work", "projects"]).sort(
    (a, b) =>
      a.metadata.order - b.metadata.order ||
      new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
}

export function getPosts(customPath = ["", "", "", ""]) {
  // Posts are read at build time. The ignore comment keeps Next from tracing
  // the whole project (images and video included) into every server function.
  const postsDir = path.join(/* turbopackIgnore: true */ process.cwd(), ...customPath);
  return getMDXData(postsDir);
}
