import { Meta, Schema } from "@once-ui-system/core";
import { baseURL, about, blog, person } from "@/resources";
import { getBlogPosts } from "@/utils/utils";
import { ContactCTA, PostCard, SectionHeading, Stagger, StaggerItem } from "@/components/cyber";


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
          <Stagger className="cy-story-grid">
            {posts.map((post, index) => (
              <StaggerItem key={post.slug} className="cy-story-item">
                <PostCard slug={post.slug} metadata={post.metadata} content={post.content} index={index} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      <ContactCTA />
    </div>
  );
}
