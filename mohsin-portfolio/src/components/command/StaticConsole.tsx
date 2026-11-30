"use client";

import { PANELS, type PanelId } from "@/lib/panels";
import ScreenContent from "./ScreenContent";
import styles from "./command.module.css";

/**
 * Shown instead of the 3D scene on devices without WebGL: the same holo-screens as flat cards,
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
        {PANELS.map((p, i) => (
          <li key={p.id} className={styles.fallbackCard}>
            <div className={styles.screen} aria-hidden="true">
              <div className={styles.screenBar}>
                <span>SCR-0{i + 1}</span>
                <span>{p.object}</span>
              </div>
              <div className={styles.screenBody}>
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
            <div className={styles.screen} aria-hidden="true">
              <div className={styles.screenBar}>
                <span>LOG</span>
                <span>Archive</span>
              </div>
              <div className={styles.screenBody}>Case logs ({caseLogCount}) →</div>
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
