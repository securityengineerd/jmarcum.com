import { getBlogPosts, getPosts } from "@/utils/utils";
import { baseURL, routes as routesConfig } from "@/resources";

// Generated once at build time for the static export.
export const dynamic = "force-static";

export default async function sitemap() {
  const works = getPosts(["src", "app", "work", "projects"]).map((post) => ({
    url: `${baseURL}/work/${post.slug}/`,
    lastModified: post.metadata.publishedAt,
  }));

  const posts = routesConfig["/blog"]
    ? getBlogPosts().map((post) => ({
        url: `${baseURL}/blog/${post.slug}/`,
        lastModified: post.metadata.publishedAt,
      }))
    : [];

  const activeRoutes = Object.keys(routesConfig).filter(
    (route) => routesConfig[route as keyof typeof routesConfig] && route !== "/about",
  );

  const routes = activeRoutes.map((route) => ({
    url: `${baseURL}${route !== "/" ? `${route}/` : "/"}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  return [...routes, ...works, ...posts];
}
