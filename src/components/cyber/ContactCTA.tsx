import { Icon } from "@once-ui-system/core";
import { contact, home, person, routes, services, social } from "@/resources";
import { EmailTrigger } from "@/components/contact/ContactModal";
import { PillButton, Reveal } from "./motion";

/**
 * Contact panel. By default it is the compact closing call-to-action with a
 * link to /services. With `withServices` it is the main content of /services:
 * the headline becomes the page h1 and the service cards are shown.
 */
export function ContactCTA({ withServices = false }: { withServices?: boolean }) {
  const linkedin = social.find((s) => s.name === "LinkedIn")?.link;
  const talkHref = home.availability.booking?.href ?? "#contact";
  const Heading = withServices ? "h1" : "h2";
  return (
    <Reveal className="cy-contact metal-panel" id="contact">
      <div className="cy-contact-inner">
        <p className="section-kicker">{withServices ? services.kicker : contact.kicker}</p>
        <Heading className="font-display metal-text cy-contact-title cy-contact-title-sentence">
          {withServices ? services.heading : contact.headline}
        </Heading>
        {withServices && services.items.length > 0 && (
          <div className="cy-contact-points">
            {services.items.map((item) => (
              <article key={item.title} className="cy-contact-point">
                <h2 className="cy-contact-point-title">{item.title}</h2>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        )}
        {contact.body && <p className="cy-contact-body">{contact.body}</p>}
        <div className="cy-actions">
          <PillButton href={talkHref} calPopup>Let’s talk</PillButton>
          {!withServices && routes["/services"] && (
            <PillButton href={services.path} variant="ghost">
              View services
            </PillButton>
          )}
          {linkedin && (
            <PillButton href={linkedin} variant="ghost">
              LinkedIn
            </PillButton>
          )}
        </div>
        <ul className="cy-contact-meta">
          <li>
            <EmailTrigger look="link" />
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
