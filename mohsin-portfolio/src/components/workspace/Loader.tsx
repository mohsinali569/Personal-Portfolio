"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import styles from "./Loader.module.css";

const DURATION = 1300;

/**
 * A short, quiet intro shown once per browser session: name, title and a thin progress line.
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
      /* storage unavailable — show the intro */
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("gone");
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / DURATION);
      setPct(1 - Math.pow(1 - p, 2.4));
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setState("leaving"), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (state === "gone") return null;

  return (
    <div
      className={`${styles.loader} ${state === "leaving" ? styles.leaving : ""}`}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && state === "leaving") setState("gone");
      }}
      role="status"
      aria-label="Loading"
    >
      <div className={styles.inner}>
        <p className={styles.name}>{profile.name}</p>
        <p className={styles.role}>{profile.title}</p>
        <div className={styles.line}>
          <span style={{ transform: `scaleX(${pct})` }} />
        </div>
      </div>
    </div>
  );
}
