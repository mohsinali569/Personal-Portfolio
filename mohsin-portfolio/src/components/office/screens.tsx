"use client";

import { useEffect, useState } from "react";
import { experience, profile, skills } from "@/data/profile";
import { formatDuration } from "@/lib/duration";
import styles from "./office.module.css";

/*
 * What's shown on the office screens. Styled like real apps on real displays;
 * real content only. Clicking a screen opens the full section in a panel.
 */

/** Desk monitor: a spreadsheet of skills (Mohsin works in Excel every day). */
export function SkillsScreen() {
  return (
    <div className={`${styles.app} ${styles.lightApp}`}>
      <div className={`${styles.appBar} ${styles.sheetBar}`}>
        <span className={styles.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>Skills.xlsx</span>
      </div>
      <div className={styles.formulaBar}>
        <span className={styles.cellRef}>A1</span>
        <span className={styles.fx}>fx</span>
        <span>=COUNTA(A2:A{skills.length + 1})</span>
        <span className={styles.fxValue}>{skills.length}</span>
      </div>
      <table className={styles.grid}>
        <thead>
          <tr>
            <th />
            <th>A · Skill</th>
            <th>B · Category</th>
          </tr>
        </thead>
        <tbody>
          {skills.map((s, i) => (
            <tr key={s.name} className={i === 1 ? styles.activeRow : undefined}>
              <th>{i + 2}</th>
              <td>{s.name}</td>
              <td>{s.category === "Industry Knowledge" ? "Industry" : "Tools"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Wall TV: a dashboard showing Mohsin's current role. */
export function ExperienceScreen() {
  const job = experience[0];
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (!job) return null;
  const time = now
    ? new Intl.DateTimeFormat("en-GB", { timeZone: profile.timeZone, hour: "2-digit", minute: "2-digit" }).format(now)
    : "--:--";

  return (
    <div className={`${styles.app} ${styles.tvApp}`}>
      <div className={styles.tvHead}>
        <span>
          {job.summary} · {job.company}
        </span>
        <span>
          {profile.city} {time}
        </span>
      </div>
      <div className={styles.tvBody}>
        <div>
          <p className={styles.tvLabel}>Current role</p>
          <p className={styles.tvTitle}>{job.role}</p>
          <p className={styles.tvSub}>
            {job.employmentType} · {job.workMode} · since {job.start}
            {now ? ` · ${formatDuration(job.start, job.end, now)}` : ""}
          </p>
        </div>
        <ul className={styles.tvList}>
          {job.highlights.map((h) => (
            <li key={h}>
              <span className={styles.tvCheck} aria-hidden="true">
                ✓
              </span>
              {h}
            </li>
          ))}
        </ul>
        <div className={styles.tvTags}>
          {job.skills.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
