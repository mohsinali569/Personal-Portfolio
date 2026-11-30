import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import { SHOW_DRAFTS, caseNumber, visibleCaseStudies } from "@/lib/caseStudies";
import styles from "./work.module.css";

export const metadata: Metadata = {
  title: `Case logs · ${profile.name}`,
  description: `Real work by ${profile.name}: customer support, account management and Excel reporting, with results.`,
  alternates: { canonical: "/work" },
};

export default function WorkIndex() {
  const cases = visibleCaseStudies();

  return (
    <div className={styles.page}>
      <div className="container">
        <nav className={styles.topbar} aria-label="Navigation">
          <Link href="/" className={styles.back}>
            ← Back to command center
          </Link>
          <div className={styles.topLinks}>
            <Link href="/cv" className={styles.chip}>
              Quick CV
            </Link>
            <Link href="/#contact" className={styles.chip}>
              Contact
            </Link>
          </div>
        </nav>

        <header className={styles.hero}>
          <p className={styles.eyebrow}>Archive · Case logs</p>
          <h1 className={styles.h1}>
            Work that moved <em>the numbers.</em>
          </h1>
          <p className={styles.lede}>
            Problems I&apos;ve solved in customer support, account management and reporting: what was wrong, what I did,
            and what changed.
          </p>
        </header>

        {cases.length > 0 ? (
          <ul className={styles.grid}>
            {cases.map((c) => (
              <li key={c.slug}>
                <Link href={`/work/${c.slug}`} className={`${styles.frame} ${styles.card}`}>
                  <span className={styles.scan} aria-hidden="true" />
                  <span className={styles.cardTop}>
                    <span className={styles.code}>LOG-{caseNumber(c.slug)}</span>
                    {c.draft ? <span className={styles.draft}>DRAFT</span> : <span className={styles.category}>{c.category}</span>}
                  </span>
                  {c.draft && <span className={styles.category}>{c.category}</span>}
                  <span className={styles.cardTitle}>{c.title}</span>
                  <span className={styles.cardSummary}>{c.summary}</span>
                  {c.results[0] && (
                    <span className={styles.metric}>
                      <strong>{c.results[0].value}</strong>
                      <span>{c.results[0].label}</span>
                    </span>
                  )}
                  <span className={styles.open}>Open log →</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={`${styles.frame} ${styles.empty}`}>
            <p className={styles.eyebrow}>Logs incoming</p>
            <p>Case logs are being written up. In the meantime, here&apos;s the short version.</p>
            <div className={styles.emptyActions}>
              <Link href="/cv" className="btn btn-primary">
                Read my CV
              </Link>
              <Link href="/#contact" className="btn btn-ghost">
                Get in touch
              </Link>
            </div>
          </div>
        )}

        {SHOW_DRAFTS && cases.some((c) => c.draft) && (
          <p className={styles.draftNote}>
            <strong>Preview only:</strong> logs marked DRAFT are visible in this local preview only. They
            are hidden on the live site until <code>draft: false</code> is set in <code>src/data/caseStudies.ts</code>.
          </p>
        )}
      </div>
    </div>
  );
}
