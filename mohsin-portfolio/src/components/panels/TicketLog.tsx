"use client";

import { useEffect, useState } from "react";
import { experience } from "@/data/profile";
import { formatDuration } from "@/lib/duration";
import styles from "./Panels.module.css";

/** Each job shown as a support ticket, with its highlights as the activity log. */
export default function TicketLog() {
  // Duration depends on today's date, so compute it after mount to avoid a hydration mismatch.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  return (
    <ol className={styles.tickets}>
      {experience.map((job, i) => {
        const ongoing = job.end.toLowerCase() === "present";
        const duration = now ? formatDuration(job.start, job.end, now) : "";
        return (
          <li key={job.role + job.company} className={styles.ticket}>
            <div className={styles.ticketTop}>
              <span className={styles.ticketId}>#EXP-{String(experience.length - i).padStart(2, "0")}</span>
              <span className={ongoing ? styles.statusOpen : styles.statusDone}>
                {ongoing ? "In progress" : "Resolved"}
              </span>
            </div>

            <h3 className={styles.ticketTitle}>{job.role}</h3>
            <p className={styles.ticketCo}>
              {job.company} · {job.employmentType}
            </p>

            <dl className={styles.ticketMeta}>
              <div>
                <dt>Opened</dt>
                <dd>{job.start}</dd>
              </div>
              <div>
                <dt>{ongoing ? "Open for" : "Closed"}</dt>
                <dd>{ongoing ? duration || "…" : job.end}</dd>
              </div>
              <div>
                <dt>Queue</dt>
                <dd>{job.summary}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>
                  {job.location} · {job.workMode}
                </dd>
              </div>
            </dl>

            <p className={styles.logHead}>Activity log</p>
            <ul className={styles.log}>
              {job.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <ul className={styles.chips} aria-label="Skills used">
              {job.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
