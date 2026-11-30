"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import styles from "./Loader.module.css";

const DURATION = 1300;

/**
 * A "clocking in" time card shown once per browser session.
 * Hidden by CSS when JavaScript is off, and skipped for people who prefer reduced motion.
 */
export default function Loader() {
  const [pct, setPct] = useState(0);
  const [stamp, setStamp] = useState("");
  const [state, setState] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("clocked-in") === "1";
      sessionStorage.setItem("clocked-in", "1");
    } catch {
      /* storage unavailable — show the loader */
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("gone");
      return;
    }

    setStamp(
      new Intl.DateTimeFormat("en-GB", { timeZone: profile.timeZone, hour: "2-digit", minute: "2-digit" }).format(
        new Date(),
      ),
    );

    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / DURATION);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setState("leaving"), 380);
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
      <div className={styles.card}>
        <p className={styles.head}>
          <span>TIME CARD</span>
          <span>{profile.company.toUpperCase()}</span>
        </p>
        <p className={styles.name}>{profile.name}</p>
        <p className={styles.role}>{profile.title}</p>
        <div className={styles.bar}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className={styles.foot}>
          <span>Clocking in…</span>
          <span className={styles.pct}>{pct}%</span>
        </p>
        {pct === 100 && <span className={styles.stamp}>IN {stamp}</span>}
      </div>
    </div>
  );
}
