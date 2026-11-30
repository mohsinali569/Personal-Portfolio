"use client";

import { PANELS, type PanelId } from "@/lib/panels";
import styles from "./command.module.css";

interface Props {
  /** Optional "Blueprint" toggle (only for 3D scenes) */
  inspect?: boolean;
  onToggleInspect?: () => void;
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
  speaking: boolean;
  caseLogCount: number;
}

/**
 * Overlay on the 3D scene: the navigation bar
 * (the accessible way into every section — the 3D windows are mouse/touch only).
 */
export default function Hud({ inspect, onToggleInspect, onOpen, onOrb, speaking, caseLogCount }: Props) {
  return (
    <div className={styles.hud}>
      <nav className={styles.dock} aria-label="Sections">
        {PANELS.map((p) => (
          <button key={p.id} type="button" className={styles.dockBtn} onClick={() => onOpen(p.id)}>
            {p.label}
          </button>
        ))}
        {caseLogCount > 0 && (
          <a href="/work" className={styles.dockBtn}>
            Case logs
          </a>
        )}
        <span className={styles.dockDivider} aria-hidden="true" />
        <button type="button" className={styles.dockBtn} onClick={onOrb} aria-pressed={speaking}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
          </svg>
          {speaking ? "Stop" : "Listen"}
        </button>
{onToggleInspect && (
          <button type="button" className={styles.dockBtn} onClick={onToggleInspect} aria-pressed={inspect}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-4.5-4.5" />
          </svg>
          Blueprint
        </button>
        )}
      </nav>
    </div>
  );
}
