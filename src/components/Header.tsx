import { getBlogPosts, getProjects } from "@/utils/utils";
import { HeaderNav } from "./HeaderNav";

/** Loads project and post titles for the header menus at build time. */
export function Header() {
  const projects = getProjects().map((project) => ({
    slug: project.slug,
    title: project.metadata.title,
  }));
  const posts = getBlogPosts().map((post) => ({
    slug: post.slug,
    title: post.metadata.title,
  }));

  return <HeaderNav projects={projects} posts={posts} />;
}
