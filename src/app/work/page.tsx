import { Meta } from "@once-ui-system/core";
import { baseURL, work } from "@/resources";
import { getProjects } from "@/utils/utils";
import { JsonLd } from "@/components";
import { collectionGraph } from "@/utils/structuredData";
import { ContactCTA, ProjectCard, SectionHeading, Stagger, StaggerItem } from "@/components/cyber";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: work.title,
    description: work.description,
    baseURL: baseURL,
    image: "/images/og/work.png",
    path: work.path,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Work() {
  const projects = getProjects();
  return (
    <div className="cy-page">
      <JsonLd
        id="schema-work"
        data={collectionGraph({
          path: work.path,
          title: work.title,
          description: work.description,
          image: "/images/og/work.png",
        })}
      />
      <section id="projects" style={{ paddingTop: "1.5rem" }}>
        <SectionHeading as="h1" size="xl" kicker={work.kicker} title={work.heading} intro={work.intro} />
        <Stagger className="cy-grid">
          {projects.map((p, i) => (
            <StaggerItem key={p.slug}>
              <ProjectCard slug={p.slug} metadata={p.metadata} priority={i < 2} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <ContactCTA />
    </div>
  );
}
