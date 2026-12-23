import { Icon, Meta, Schema } from "@once-ui-system/core";
import { baseURL, about, person, social } from "@/resources";
import { EmailTrigger } from "@/components/contact/ContactModal";
import {
  ContactCTA,
  Headshot,
  HeroItem,
  HeroSequence,
  PillButton,
  Reveal,
  SectionHeading,
  Stagger,
  StaggerItem,
  Timeline,
} from "@/components/cyber";

export async function generateMetadata() {
  const metadata = Meta.generate({
    title: about.title,
    description: about.description,
    baseURL: baseURL,
    image: "/images/og/about.png",
    path: about.path,
  });
  // Meta.generate writes a canonical only alongside language alternates.
  return { ...metadata, alternates: { canonical: metadata.openGraph.url } };
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function About() {
  const sections = [
    { title: about.intro.title, display: about.intro.display },
    { title: about.work.title, display: about.work.display },
    { title: about.studies.title, display: about.studies.display },
    { title: about.technical.title, display: about.technical.display },
  ].filter((s) => s.display);

  return (
    <div className="cy-page">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={about.title}
        description={about.description}
        path={about.path}
        image="/images/og/about.png"
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <div className="cy-about">
        {/* Left rail (Magic Portfolio layout): portrait, location, contents. */}
        <aside className="cy-about-aside">
          <HeroSequence style={{ width: "100%" }}>
            <HeroItem>
              <div className="cy-about-portrait">
                <Headshot />
              </div>
            </HeroItem>
          </HeroSequence>
          <p className="cy-meta-line">
            <Icon name="globe" size="xs" />
            {person.locationLabel} · Phoenix metro
          </p>
          {about.tableOfContent.display && (
            <nav aria-label="On this page">
              <ul className="cy-toc">
                {sections.map((s) => (
                  <li key={s.title}>
                    <a href={`#${slug(s.title)}`}>{s.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>

        <div className="cy-about-main">
          <HeroSequence>
            <HeroItem>
              <p className="section-kicker">Career</p>
            </HeroItem>
            <HeroItem>
              <h1 className="font-display metal-text cy-h cy-h-xl">{person.name}</h1>
            </HeroItem>
            <HeroItem>
              <p className="cy-about-role">{person.role}</p>
            </HeroItem>
            <HeroItem className="cy-actions" style={{ marginTop: "1.5rem" }}>
              {social
                .filter((s) => s.essential && (s.link || s.contact))
                .map((s, i) =>
                  s.contact ? (
                    <EmailTrigger key={s.name} look={i === 0 ? "pill" : "pill-ghost"} />
                  ) : (
                    <PillButton key={s.name} href={s.link} variant={i === 0 ? "solid" : "ghost"}>
                      <Icon name={s.icon} size="xs" />
                      {s.name}
                    </PillButton>
                  ),
                )}
            </HeroItem>
          </HeroSequence>

          {about.intro.display && (
            <section id={slug(about.intro.title)}>
              <SectionHeading kicker="Introduction" title="Who I am" size="m" />
              <Reveal className="cy-prose">{about.intro.description}</Reveal>
            </section>
          )}

          {about.work.display && (
            <section id={slug(about.work.title)}>
              <SectionHeading kicker="Experience" title="Career history" size="l" />
              <Timeline />
            </section>
          )}

          {about.studies.display && (
            <section id={slug(about.studies.title)}>
              <SectionHeading kicker="Education" title={about.studies.title} size="m" />
              <Stagger as="ul" className="cy-edu">
                {about.studies.institutions.map((inst) => (
                  <StaggerItem as="li" key={inst.name} className="glass">
                    <p className="cy-edu-name">{inst.name}</p>
                    <p className="cy-edu-desc">{inst.description}</p>
                    {inst.timeframe && <p className="cy-edu-year">{inst.timeframe}</p>}
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          )}

          {about.technical.display && (
            <section id={slug(about.technical.title)}>
              <SectionHeading kicker="Skills" title={about.technical.title} size="m" />
              <Stagger className="cy-skills">
                {about.technical.skills.map((skill) => (
                  <StaggerItem key={skill.title} className="cy-skill glass">
                    <h3>{skill.title}</h3>
                    {skill.description && <p>{skill.description}</p>}
                    {skill.tags && skill.tags.length > 0 && (
                      <ul className="cy-skill-tags">
                        {skill.tags.map((tag) => (
                          <li key={tag.name}>
                            {tag.icon && <Icon name={tag.icon} size="xs" />}
                            {tag.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          )}
        </div>
      </div>

      <ContactCTA />
    </div>
  );
}
