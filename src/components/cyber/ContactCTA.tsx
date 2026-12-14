import { Icon } from "@once-ui-system/core";
import { contact, home, person, social } from "@/resources";
import { PillButton, Reveal } from "./motion";

export function ContactCTA() {
  const linkedin = social.find((s) => s.name === "LinkedIn")?.link;
  const talkHref = home.availability.booking?.href ?? `mailto:${person.email}`;
  return (
    <Reveal className="cy-contact metal-panel" id="contact">
      <div className="cy-contact-inner">
        <p className="section-kicker">{contact.kicker}</p>
        <h2 className="font-display metal-text cy-contact-title cy-contact-title-sentence">
          {contact.headline}
        </h2>
        {contact.points?.length && contact.pointsLabel ? (
          <p className="section-kicker cy-contact-points-label">{contact.pointsLabel}</p>
        ) : null}
        {contact.points?.length ? (
          <div className="cy-contact-points">
            {contact.points.map((point) => (
              <article key={point.title} className="cy-contact-point">
                <h3 className="cy-contact-point-title">{point.title}</h3>
                <p>{point.body}</p>
              </article>
            ))}
          </div>
        ) : null}
        {contact.body && <p className="cy-contact-body">{contact.body}</p>}
        <div className="cy-actions">
          <PillButton href={talkHref} calPopup>Let’s talk</PillButton>
          {linkedin && (
            <PillButton href={linkedin} variant="ghost">
              LinkedIn
            </PillButton>
          )}
        </div>
        <ul className="cy-contact-meta">
          <li>
            <Icon name="email" size="xs" />
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </li>
          <li>
            <Icon name="globe" size="xs" />
            {person.locationLabel} · Phoenix metro
          </li>
        </ul>
      </div>
    </Reveal>
  );
}
