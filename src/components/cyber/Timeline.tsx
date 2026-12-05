import { about } from "@/resources";
import { Stagger, StaggerItem } from "./motion";

/** Work history as a vertical timeline (cyber "Career history" layout). */
export function Timeline() {
  return (
    <Stagger as="ol" className="cy-timeline">
      {about.work.experiences.map((job, index) => (
        <StaggerItem as="li" key={`${job.company}-${index}`} className="cy-job" id={job.company}>
          <span className="cy-job-dot" aria-hidden />
          <div className="cy-job-head">
            <p className="cy-job-when">
              {job.timeframe}
              {job.current ? " · Current" : ""}
            </p>
            <h3 className="cy-job-role">{job.role}</h3>
            <p className="cy-job-org">
              {job.company}
              {job.formerly && <span className="dim"> (formerly {job.formerly})</span>}
              {job.location && <span className="dim"> · {job.location}</span>}
            </p>
          </div>
          <div className="cy-job-body">
            {job.summary && <p className="cy-job-summary">{job.summary}</p>}
            {job.achievements.length > 0 && (
              <ul className="cy-bullets">
                {job.achievements.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            )}
            {job.tags && job.tags.length > 0 && (
              <ul className="cy-chips">
                {job.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
