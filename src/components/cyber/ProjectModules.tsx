import { ProjectShots } from "./ProjectShots";
import { ProjectSlider } from "./ProjectSlider";
import { Reveal } from "./motion";
import type { ProjectModule } from "@/utils/utils";

/** Combined-platform modules (e.g. EDL management and PK-Fidelity on Master Forge). */
export function ProjectModules({ modules }: { modules: ProjectModule[] }) {
  if (modules.length === 0) return null;
  return (
    <div className="cy-modules">
      {modules.map((mod, index) => (
        <Reveal key={mod.id} id={mod.id} className="cy-module glass" delay={0.04 * index}>
          <div className="cy-module-head">
            <h2 className="cy-module-title">{mod.title}</h2>
            {mod.formerly && <p className="cy-module-formerly">formerly {mod.formerly}</p>}
            {mod.status && <span className="cy-status">{mod.status}</span>}
          </div>
          <div className="cy-module-body">
            {mod.description && <p className="cy-module-desc">{mod.description}</p>}
            {mod.features.length > 0 && (
              <ul className="cy-bullets">
                {mod.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
          </div>
          {mod.shots.length > 0 && (
            <div className="cy-module-media">
              {mod.shots.length >= 2 ? (
                <ProjectSlider shots={mod.shots} label={mod.title} eager={index === 0} />
              ) : (
                <ProjectShots shots={mod.shots} label={mod.title} eager={index === 0} aspect={mod.aspect} />
              )}
            </div>
          )}
        </Reveal>
      ))}
    </div>
  );
}
