import type { Metadata } from "next";
import Link from "next/link";
import { experience, profile, skills, type SkillCategory } from "@/data/profile";
import PrintButton from "@/components/cv/PrintButton";
import styles from "./cv.module.css";

export const metadata: Metadata = {
  title: `CV · ${profile.name} · ${profile.title}`,
  description: `One-page CV of ${profile.name}, ${profile.title} at ${profile.company}. ${profile.tagline}`,
  alternates: { canonical: "/cv" },
};

const CATEGORIES: SkillCategory[] = ["Industry Knowledge", "Tools & Technologies"];

function cleanUrl(href: string) {
  return href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** Plain, printable one-page CV for recruiters. All content comes from src/data/profile.ts. */
export default function CvPage() {
  return (
    <div className={styles.page}>
      <nav className={styles.toolbar} aria-label="CV actions">
        <Link href="/" className={styles.back}>
          ← Back to the desk
        </Link>
        <PrintButton />
      </nav>

      <main className={styles.sheet}>
        <header className={styles.header}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={92} height={92} className={styles.photo} />
          <div className={styles.headText}>
            <h1 className={styles.name}>{profile.name}</h1>
            <p className={styles.title}>
              {profile.title} · {profile.company}
            </p>
            <ul className={styles.contact}>
              <li>{profile.location}</li>
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
              {profile.phone && (
                <li>
                  <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                </li>
              )}
              {profile.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {cleanUrl(s.href)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {profile.availability && <p className={styles.badge}>{profile.availability}</p>}
        </header>

        <section className={styles.section} aria-labelledby="cv-summary">
          <h2 id="cv-summary" className={styles.h2}>
            Summary
          </h2>
          <div className={styles.summary}>
            {profile.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="cv-experience">
          <h2 id="cv-experience" className={styles.h2}>
            Experience
          </h2>
          {experience.map((job) => (
            <article key={job.role + job.company} className={styles.job}>
              <div className={styles.jobHead}>
                <div>
                  <h3 className={styles.role}>{job.role}</h3>
                  <p className={styles.company}>
                    {job.company} · {job.employmentType} · {job.location} ({job.workMode})
                  </p>
                </div>
                <p className={styles.dates}>
                  {job.start} – {job.end}
                </p>
              </div>
              <ul className={styles.bullets}>
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className={styles.section} aria-labelledby="cv-skills">
          <h2 id="cv-skills" className={styles.h2}>
            Skills
          </h2>
          <div className={styles.skillGroups}>
            {CATEGORIES.map((cat) => {
              const list = skills.filter((s) => s.category === cat);
              if (!list.length) return null;
              return (
                <div key={cat}>
                  <h3 className={styles.h3}>{cat}</h3>
                  <ul className={styles.skills}>
                    {list.map((s) => (
                      <li key={s.name}>{s.name}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
