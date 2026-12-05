import { Icon } from "@once-ui-system/core";
import { home } from "@/resources";
import { Stagger, StaggerItem } from "./motion";

export function Stats() {
  return (
    <Stagger className="cy-stats" aria-label="Highlights">
      {home.stats.map((stat) => (
        <StaggerItem key={stat.label} className="cy-stat glass">
          <span className="cy-icon-badge">
            <Icon name={stat.icon} size="xs" />
          </span>
          <div>
            <p className="cy-stat-value font-display">{stat.value}</p>
            <p className="cy-stat-label">{stat.label}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
