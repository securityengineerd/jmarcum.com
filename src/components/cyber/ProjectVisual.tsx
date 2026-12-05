import { Icon } from "@once-ui-system/core";
import type { IconName } from "@/resources/icons";

/**
 * Stand-in visual for projects without a public screenshot, in the cyber
 * site's window-frame style. OPCON keeps the illustrative incident-queue mock
 * from the cyber portfolio; other projects get a quiet titled frame.
 */
export function ProjectVisual({ slug, title, icon }: { slug: string; title: string; icon?: string }) {
  if (slug === "opcon") return <OpconVisual />;
  return (
    <Frame label={title}>
      <div className="cy-visual-generic">
        <span className="cy-icon-badge cy-icon-badge-lg">
          <Icon name={(icon as IconName) ?? "terminal"} size="m" />
        </span>
        <span className="font-display metal-text cy-visual-title">{title}</span>
      </div>
    </Frame>
  );
}

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="cy-visual">
      <div className="cy-visual-bar">
        <span />
        <span />
        <span />
        <em>{label}</em>
      </div>
      <div className="cy-visual-body">{children}</div>
    </div>
  );
}

function OpconVisual() {
  const rows = [
    { pri: "P1", label: "Playbook · containment", state: "Active", tone: "light" },
    { pri: "P2", label: "Identity anomaly", state: "Queued", tone: "mid" },
    { pri: "P4", label: "Non-actionable alert", state: "Auto-closed", tone: "dim" },
    { pri: "P3", label: "Endpoint review", state: "Triage", tone: "mid" },
  ];
  return (
    <Frame label="Incident queue · illustration">
      <div className="cy-opcon-head">
        <div>
          <p className="cy-opcon-kicker">Priority mix</p>
          <p className="cy-opcon-title">Investigator focus</p>
        </div>
        <div className="cy-opcon-bars" aria-hidden>
          {[18, 28, 22, 36, 30, 42, 26].map((h, i) => (
            <span key={i} style={{ height: h }} />
          ))}
        </div>
      </div>
      <ul className="cy-opcon-rows">
        {rows.map((row) => (
          <li key={row.label}>
            <span>
              <code>{row.pri}</code>
              {row.label}
            </span>
            <em className={`tone-${row.tone}`}>{row.state}</em>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
