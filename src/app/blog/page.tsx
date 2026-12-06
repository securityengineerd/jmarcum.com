import { Meta, Schema } from "@once-ui-system/core";
import { baseURL, about, blog, person } from "@/resources";
import { getBlogPosts } from "@/utils/utils";
import { ContactCTA, PostCard, SectionHeading, SpotlightGrid, Stagger, StaggerItem } from "@/components/cyber";


function gridMod(count: number): string {
  if (count <= 1) return "cy-bento-grid--solo";
  if (count === 2) return "cy-bento-grid--duo";
  if (count === 3) return "cy-bento-grid--trio";
  return "cy-bento-grid--many";
}

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: blog.title,
    description: blog.description,
    baseURL: baseURL,
    image: "/images/og/home.png",
    path: blog.path,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Blog() {
  const posts = getBlogPosts();
  return (
    <div className="cy-page">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={blog.path}
        title={blog.title}
        description={blog.description}
        image="/images/og/home.png"
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <section style={{ paddingTop: "1.5rem" }}>
        <SectionHeading as="h1" size="xl" kicker={blog.kicker} title={blog.heading} intro={blog.intro} />
        {posts.length === 0 ? (
          <p className="cy-section-intro">No posts yet.</p>
        ) : (
          <SpotlightGrid>
            <Stagger className={`cy-bento-grid ${gridMod(posts.length)}`}>
              {posts.map((post, index) => (
                <StaggerItem
                  key={post.slug}
                  className={index === 0 ? "cy-bento-item cy-bento-item--featured" : "cy-bento-item"}
                >
                  <PostCard slug={post.slug} metadata={post.metadata} featured={index === 0} />
                </StaggerItem>
              ))}
            </Stagger>
          </SpotlightGrid>
        )}
      </section>

      <ContactCTA />
    </div>
  );
}
