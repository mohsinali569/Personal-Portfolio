"use client";

import { PANELS, type PanelId } from "@/lib/panels";
import ScreenContent from "./ScreenContent";
import styles from "./command.module.css";

/**
 * Shown instead of the 3D scene on devices without WebGL: the same glass windows as flat cards,
 * each with a full-size button over it, so every section is still reachable.
 */
export default function StaticConsole({
  onOpen,
  caseLogCount,
}: {
  onOpen: (id: PanelId) => void;
  caseLogCount: number;
}) {
  return (
    <section className={styles.fallback} aria-label="Sections">
      <ul className={styles.fallbackGrid}>
        {PANELS.map((p) => (
          <li key={p.id} className={styles.fallbackCard}>
            <div className={styles.window} aria-hidden="true">
              <div className={styles.windowBar}>
                <span className={styles.windowDots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span>{p.label}</span>
                <span className={styles.windowOpen}>Open ↗</span>
              </div>
              <div className={styles.windowBody}>
                <ScreenContent id={p.id} />
              </div>
            </div>
            <button type="button" className={styles.fallbackHit} onClick={() => onOpen(p.id)}>
              <span className="sr-only">Open {p.label}</span>
            </button>
          </li>
        ))}
        {caseLogCount > 0 && (
          <li className={styles.fallbackCard}>
            <div className={styles.window} aria-hidden="true">
              <div className={styles.windowBar}>
                <span className={styles.windowDots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span>Case logs</span>
                <span className={styles.windowOpen}>Open ↗</span>
              </div>
              <div className={styles.windowBody}>Case logs ({caseLogCount}) →</div>
            </div>
            <a href="/work" className={styles.fallbackHit}>
              <span className="sr-only">Case logs</span>
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}
