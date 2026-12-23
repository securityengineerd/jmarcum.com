import { Icon, IconButton } from "@once-ui-system/core";
import { person, social } from "@/resources";
import { EmailTrigger } from "@/components/contact/ContactModal";
import styles from "./Footer.module.scss";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copy}>
          <span className={styles.dim}>© {currentYear}</span> {person.name}
          <span className={styles.dim}>
            {" "}
            · {person.role} · {person.locationLabel}
          </span>
          <br />
          <span className={styles.credit}>
            {/* Attribution required by the Magic Portfolio licence (CC BY-NC 4.0). Keep this link. */}
            Built on{" "}
            <a href="https://once-ui.com/products/magic-portfolio" target="_blank" rel="noopener noreferrer">
              Magic Portfolio by Once UI
            </a>{" "}
            (
            <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">
              CC BY-NC 4.0
            </a>
            ), modified.
          </span>
        </p>
        <div className={styles.social}>
          {social.map((item) =>
            item.contact ? (
              <EmailTrigger key={item.name} look="icon" aria-label={item.name} title={item.name}>
                <Icon name={item.icon} size="s" />
              </EmailTrigger>
            ) : (
              item.link && (
                <IconButton
                  key={item.name}
                  href={item.link}
                  icon={item.icon}
                  tooltip={item.name}
                  aria-label={item.name}
                  size="s"
                  variant="ghost"
                />
              )
            ),
          )}
        </div>
      </div>
    </footer>
  );
};
