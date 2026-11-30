"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import { PANELS, type PanelId } from "@/lib/panels";
import { formatClock, timeGap, timeIn, type Time } from "@/lib/time";
import styles from "./command.module.css";

interface Props {
  scan: boolean;
  onToggleScan: () => void;
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
  speaking: boolean;
  caseLogCount: number;
}

/**
 * Heads-up display over the 3D scene: status, clocks, radar, and the section navigation
 * (the accessible way to reach every section — the 3D screens themselves are mouse/touch only).
 */
export default function Hud({ scan, onToggleScan, onOpen, onOrb, speaking, caseLogCount }: Props) {
  const [times, setTimes] = useState<{ there: Time; here: Time } | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTimes({ there: timeIn(profile.timeZone, now), here: timeIn(undefined, now) });
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={styles.hud}>
      <span className={`${styles.corner} ${styles.cTL}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cTR}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cBL}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cBR}`} aria-hidden="true" />

      <div className={styles.hudTopLeft}>
        <span className={styles.hudTitle} data-text="OPS // COMMAND CENTER">
          OPS // COMMAND CENTER
        </span>
        <span className={styles.hudOnline}>
          <i /> ALL SYSTEMS ONLINE
        </span>
      </div>

      <div className={styles.hudTopRight}>
        <div className={styles.radar} aria-hidden="true">
          <i />
        </div>
        <div className={styles.clocks}>
          <span>
            {profile.city.toUpperCase()} <b>{times ? formatClock(times.there) : "--:--"}</b>
          </span>
          <span>
            YOU <b>{times ? formatClock(times.here) : "--:--"}</b>
          </span>
          <span className={styles.hudGap}>{times ? timeGap(times.there, times.here, profile.city) : " "}</span>
        </div>
      </div>

      <nav className={styles.hudNav} aria-label="Sections">
        {PANELS.map((p, i) => (
          <button key={p.id} type="button" className={styles.navBtn} onClick={() => onOpen(p.id)}>
            <span className={styles.navCode}>0{i + 1}</span>
            {p.label}
          </button>
        ))}
        {caseLogCount > 0 && (
          <a href="/work" className={styles.navBtn}>
            <span className={styles.navCode}>LOG</span>
            Case logs
          </a>
        )}
        <button type="button" className={`${styles.navBtn} ${styles.navCore}`} onClick={onOrb} aria-pressed={speaking}>
          <span className={styles.navCode}>◉</span>
          {speaking ? "Stop intro" : "Hear intro"}
        </button>
        <button type="button" className={styles.navBtn} onClick={onToggleScan} aria-pressed={scan}>
          <span className={styles.navCode}>⌖</span>
          {scan ? "Exit scan" : "Scan"}
        </button>
      </nav>
    </div>
  );
}
