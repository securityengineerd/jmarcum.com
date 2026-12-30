import { Meta } from "@once-ui-system/core";
import { baseURL, services } from "@/resources";
import { JsonLd } from "@/components";
import { collectionGraph } from "@/utils/structuredData";
import { ContactCTA } from "@/components/cyber";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: services.title,
    description: services.description,
    baseURL: baseURL,
    image: "/images/og/home.png",
    path: services.path,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

export default function Services() {
  return (
    <div className="cy-page">
      <JsonLd
        id="schema-services"
        data={collectionGraph({
          path: services.path,
          title: services.title,
          description: services.description,
          image: "/images/og/home.png",
        })}
      />
      <section id="services" style={{ paddingTop: "1.5rem" }}>
        <ContactCTA withServices />
      </section>
    </div>
  );
}
