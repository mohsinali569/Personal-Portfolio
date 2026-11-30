import { profile, stats } from "@/data/profile";
import styles from "./Panels.module.css";

export default function AboutPanel() {
  return (
    <div className={styles.about}>
      <div className={styles.aboutHead}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.photo} alt={`Portrait of ${profile.name}`} className={styles.photo} width={96} height={96} />
        <div>
          <p className={styles.name}>{profile.name}</p>
          <p className={styles.role}>
            {profile.title} · {profile.company}
          </p>
          <p className={styles.meta}>{profile.location}</p>
        </div>
      </div>

      <div className={styles.prose}>
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <dl className={styles.stats}>
        {stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.actions}>
        <a href="#contact" className="btn btn-primary">
          Raise a ticket
        </a>
        <a href="#skills" className="btn btn-ghost">
          See my skills
        </a>
        {profile.socials.map((s) => (
          <a key={s.href} href={s.href} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
            {s.label} ↗
          </a>
        ))}
      </div>

      <p className={styles.copyright}>
        © {new Date().getFullYear()} {profile.name}. All rights reserved.
      </p>
    </div>
  );
}
