import { experience, profile, skills } from "@/data/profile";
import type { PanelId } from "@/lib/panels";
import styles from "./command.module.css";

/** The live mini-UI drawn on each holo-screen. Decorative: the real content opens in a panel. */
export default function ScreenContent({ id }: { id: PanelId }) {
  switch (id) {
    case "about":
      return (
        <div className={styles.idCard}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.photo} alt="" className={styles.idPhoto} />
          <div>
            <p className={styles.idName}>{profile.name}</p>
            <p className={styles.idRole}>{profile.title}</p>
            <p className={styles.idStatus}>
              <i /> ONLINE · {profile.city.toUpperCase()}
            </p>
          </div>
          <div className={styles.idBars} aria-hidden="true">
            {[...Array(18)].map((_, i) => (
              <i key={i} style={{ animationDelay: `${(i * 0.13) % 1.6}s` }} />
            ))}
          </div>
        </div>
      );

    case "skills":
      return (
        <div className={styles.sheet}>
          <p className={styles.formula}>
            <b>fx</b> =COUNTA(Skills) <span>{skills.length}</span>
          </p>
          <ul>
            {skills.slice(0, 5).map((s, i) => (
              <li key={s.name} style={{ animationDelay: `${i * 0.35}s` }}>
                <span>{s.name}</span>
                <span className={styles.bar} style={{ ["--w" as string]: `${92 - i * 11}%` }} />
              </li>
            ))}
          </ul>
        </div>
      );

    case "experience": {
      const job = experience[0];
      return (
        <div className={styles.queue}>
          <p className={styles.queueHead}>
            <span>QUEUE · {job?.summary.toUpperCase()}</span>
            <span className={styles.live}>● LIVE</span>
          </p>
          <ul>
            {(job?.highlights ?? []).map((h, i) => (
              <li key={h} style={{ animationDelay: `${i * 1.1}s` }}>
                <span className={styles.tid}>#{String(1040 + i * 7)}</span>
                <span className={styles.tText}>{h}</span>
                <span className={styles.tState}>DONE</span>
              </li>
            ))}
          </ul>
          <p className={styles.queueFoot}>
            {job?.role} · {job?.company} · since {job?.start}
          </p>
        </div>
      );
    }

    case "contact":
      return (
        <div className={styles.comm}>
          <p className={styles.commHead}>COMM-LINK · CHANNEL OPEN</p>
          <div className={styles.wave} aria-hidden="true">
            {[...Array(28)].map((_, i) => (
              <i key={i} style={{ animationDelay: `${(i * 0.07) % 1.2}s` }} />
            ))}
          </div>
          <p className={styles.commMail}>{profile.email}</p>
          <p className={styles.commCta}>Tap to raise a ticket →</p>
        </div>
      );
  }
}
