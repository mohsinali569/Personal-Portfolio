"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import styles from "./Loader.module.css";

const DURATION = 1700;

const LINES = [
  "INITIALIZING OPS COMMAND CENTER",
  `LOADING OPERATOR PROFILE · ${profile.name.toUpperCase()}`,
  "CALIBRATING HOLO-SCREENS",
  "ENERGY CORE · ONLINE",
];

/**
 * A short boot sequence shown once per browser session.
 * Hidden by CSS when JavaScript is off or on repeat visits, and skipped for people who prefer reduced motion.
 */
export default function Loader() {
  const [pct, setPct] = useState(0);
  const [state, setState] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("booted") === "1";
      sessionStorage.setItem("booted", "1");
    } catch {
      /* storage unavailable — show the boot sequence */
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("gone");
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / DURATION);
      setPct(Math.round((1 - Math.pow(1 - p, 2.2)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setState("leaving"), 450);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (state === "gone") return null;

  const shown = Math.min(LINES.length, Math.floor((pct / 100) * LINES.length) + 1);

  return (
    <div
      className={`${styles.loader} ${state === "leaving" ? styles.leaving : ""}`}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && state === "leaving") setState("gone");
      }}
      role="status"
      aria-label="Loading"
    >
      <div className={styles.panel}>
        <p className={styles.head}>
          <span>OPS // BOOT</span>
          <span>{profile.city.toUpperCase()} NODE</span>
        </p>
        <ul className={styles.lines}>
          {LINES.slice(0, shown).map((l, i) => (
            <li key={l}>
              <span className={styles.prompt}>&gt;</span> {l}
              <span className={styles.ok}>{i < shown - 1 || pct === 100 ? "OK" : "…"}</span>
            </li>
          ))}
        </ul>
        <div className={styles.bar}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className={styles.foot}>
          <span>{pct === 100 ? "ACCESS GRANTED" : "SYNCING"}</span>
          <span className={styles.pct}>{pct}%</span>
        </p>
      </div>
    </div>
  );
}
