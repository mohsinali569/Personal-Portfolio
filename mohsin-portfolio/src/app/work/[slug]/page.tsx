import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/data/profile";
import { caseNumber, findCaseStudy, visibleCaseStudies } from "@/lib/caseStudies";
import styles from "../work.module.css";

type Props = { params: Promise<{ slug: string }> };

// Only the case logs that exist at build time get pages; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return visibleCaseStudies().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findCaseStudy((await params).slug);
  if (!c) return {};
  return {
    title: `${c.title} · ${profile.name}`,
    description: c.summary,
    alternates: { canonical: `/work/${c.slug}` },
    openGraph: { title: c.title, description: c.summary, type: "article" },
  };
}

export default async function CaseLog({ params }: Props) {
  const { slug } = await params;
  const c = findCaseStudy(slug);
  if (!c) notFound();

  const all = visibleCaseStudies();
  const i = all.findIndex((x) => x.slug === c.slug);
  const prev = all[i - 1];
  const next = all[i + 1];

  return (
    <div className={styles.page}>
      <div className="container">
        <nav className={styles.topbar} aria-label="Navigation">
          <Link href="/work" className={styles.back}>
            ← All case logs
          </Link>
          <div className={styles.topLinks}>
            <Link href="/" className={styles.chip}>
              Command center
            </Link>
            <Link href="/cv" className={styles.chip}>
              Quick CV
            </Link>
          </div>
        </nav>

        <article>
          <header className={styles.caseHero}>
            <div className={styles.heroTags}>
              <p className={styles.eyebrow}>
                LOG-{caseNumber(c.slug)} · {c.category}
              </p>
              {c.draft && <span className={styles.draft}>DRAFT</span>}
            </div>
            <h1 className={styles.h1}>{c.title}</h1>
            <p className={styles.lede}>{c.summary}</p>
            {c.draft && (
              <p className={styles.draftNote}>
                <strong>Draft:</strong> replace the [bracketed placeholders] in <code>src/data/caseStudies.ts</code>{" "}
                with real details, then set <code>draft: false</code> to publish.
              </p>
            )}

            <dl className={`${styles.frame} ${styles.meta}`}>
              <div>
                <dt>Client</dt>
                <dd>{c.client}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{c.role}</dd>
              </div>
              <div>
                <dt>Period</dt>
                <dd>{c.period}</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>{c.tools.join(", ")}</dd>
              </div>
            </dl>

            <ul className={styles.results} aria-label="Results">
              {c.results.map((r) => (
                <li key={r.label} className={`${styles.frame} ${styles.result}`}>
                  <span className={styles.resultValue}>{r.value}</span>
                  <span className={styles.resultLabel}>{r.label}</span>
                </li>
              ))}
            </ul>
          </header>

          <div className={styles.body}>
            <h2 className={styles.sectionLabel}>
              <span>01</span>The situation
            </h2>
            <div className={styles.prose}>
              {c.situation.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <h2 className={styles.sectionLabel}>
              <span>02</span>What I did
            </h2>
            <ol className={styles.steps}>
              {c.approach.map((s) => (
                <li key={s.title}>
                  <div>
                    <strong>{s.title}</strong>
                    <p>{s.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className={styles.sectionLabel}>
              <span>03</span>The outcome
            </h2>
            <div className={styles.prose}>
              {c.outcome.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {(c.images.length > 0 || c.draft) && (
              <>
                <h2 className={styles.sectionLabel}>
                  <span>04</span>Screens
                </h2>
                <div className={styles.gallery}>
                  {c.images.length > 0 ? (
                    c.images.map((img) => (
                      <figure key={img.src} className={`${styles.frame} ${styles.shot}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.src} alt={img.alt} loading="lazy" />
                        {img.caption && <figcaption>{img.caption}</figcaption>}
                      </figure>
                    ))
                  ) : (
                    <div className={`${styles.frame} ${styles.shotPending}`}>
                      Screenshot pending: add an image to /public/work/ and list it under `images`
                    </div>
                  )}
                </div>
              </>
            )}

            {c.quote && (
              <>
                <h2 className={styles.sectionLabel}>
                  <span>05</span>Feedback
                </h2>
                <blockquote className={`${styles.frame} ${styles.quote}`}>
                  <p>&ldquo;{c.quote.text}&rdquo;</p>
                  <footer>{c.quote.author}</footer>
                </blockquote>
              </>
            )}
          </div>
        </article>

        {(prev || next) && (
          <nav className={styles.pager} aria-label="More case logs">
            {prev && (
              <Link href={`/work/${prev.slug}`} className={`${styles.frame} ${styles.pagerLink}`}>
                <span>← Previous log</span>
                <strong>{prev.title}</strong>
              </Link>
            )}
            {next && (
              <Link href={`/work/${next.slug}`} className={`${styles.frame} ${styles.pagerLink} ${styles.pagerNext}`}>
                <span>Next log →</span>
                <strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        )}

        <div className={`${styles.frame} ${styles.cta}`}>
          <p>Dealing with something similar?</p>
          <Link href="/#contact" className="btn btn-primary">
            Raise a ticket →
          </Link>
        </div>
      </div>
    </div>
  );
}
