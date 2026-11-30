import { experience, profile, skills, type SkillCategory } from "@/data/profile";
import type { PanelId } from "@/lib/panels";
import styles from "./command.module.css";

const CATEGORIES: SkillCategory[] = ["Industry Knowledge", "Tools & Technologies"];

/** A preview of each section drawn on its glass window. Real content only; the full version opens in a panel. */
export default function ScreenContent({ id }: { id: PanelId }) {
  switch (id) {
    case "about":
      return (
        <div className={styles.about}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.photo} alt="" className={styles.aboutPhoto} />
          <div>
            <p className={styles.aboutName}>{profile.name}</p>
            <p className={styles.aboutRole}>
              {profile.title} at {profile.company}
            </p>
            <p className={styles.aboutMeta}>{profile.location}</p>
            {profile.availability && (
              <p className={styles.available}>
                <i aria-hidden="true" /> {profile.availability}
              </p>
            )}
          </div>
        </div>
      );

    case "skills":
      return (
        <div className={styles.skills}>
          {CATEGORIES.map((cat) => {
            const list = skills.filter((s) => s.category === cat);
            if (!list.length) return null;
            return (
              <div key={cat}>
                <p className={styles.kicker}>{cat}</p>
                <ul className={styles.chips}>
                  {list.map((s) => (
                    <li key={s.name}>{s.name}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      );

    case "experience": {
      const job = experience[0];
      if (!job) return null;
      return (
        <div className={styles.exp}>
          <p className={styles.kicker}>
            {job.start} – {job.end}
          </p>
          <p className={styles.expRole}>{job.role}</p>
          <p className={styles.expCo}>
            {job.company} · {job.employmentType} · {job.workMode}
          </p>
          <ul className={styles.expList}>
            {job.highlights.slice(0, 3).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      );
    }

    case "contact":
      return (
        <div className={styles.contact}>
          <p className={styles.kicker}>Get in touch</p>
          <p className={styles.contactLead}>Need dependable support for your customers, accounts or reporting?</p>
          <p className={styles.contactMail}>{profile.email}</p>
          <span className={styles.contactBtn}>Send a message</span>
        </div>
      );
  }
}
