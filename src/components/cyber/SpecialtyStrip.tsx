import { Icon } from "@once-ui-system/core";
import { home } from "@/resources";

export function SpecialtyStrip() {
  return (
    <div className="cy-specialties">
      <p className="section-kicker">Specializes in</p>
      <ul className="cy-specialty-list" aria-label="Technologies">
        {home.specialties.map((item) => (
          <li key={item.name}>
            <Icon name={item.icon} size="xs" aria-hidden />
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
