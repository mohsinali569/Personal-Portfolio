"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import { PALETTES, type Mode, type PaletteId } from "@/lib/theme";
import { formatClock, timeGap, timeIn } from "@/lib/time";
import styles from "./Island.module.css";

interface Props {
  palette: PaletteId;
  onPalette: (id: PaletteId) => void;
  mode: Mode;
  onToggleMode: () => void;
  onHome: () => void;
}

/**
 * The header as a floating glass "island": who, live status, and the few controls a visitor needs.
 * It tightens into a smaller capsule once the page is scrolled.
 */
export default function Island({ palette, onPalette, mode, onToggleMode, onHome }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [time, setTime] = useState<{ label: string; gap: string } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = () => {
      const now = new Date();
      const there = timeIn(profile.timeZone, now);
      setTime({ label: formatClock(there), gap: timeGap(there, timeIn(undefined, now), profile.city) });
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(id);
    };
  }, []);

  return (
    <header className={`${styles.wrap} ${scrolled ? styles.compact : ""}`}>
      <div className={styles.island}>
        <a
          href="#"
          className={styles.who}
          aria-label={`${profile.name}, ${profile.title}: back to the top`}
          onClick={(e) => {
            e.preventDefault();
            onHome();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.photo} alt="" className={styles.avatar} width={32} height={32} />
          <span className={styles.name}>
            <strong>{profile.name}</strong>
            <span>{profile.title}</span>
          </span>
        </a>

        <span className={styles.status} title={time?.gap || undefined}>
          <i aria-hidden="true" />
          <span title={profile.availability || undefined}>{profile.availability ? "Available" : "Online"}</span>
          {time && (
            <>
              <span className={styles.sep} aria-hidden="true">
                ·
              </span>
              <span className={styles.time}>
                {time.label} in {profile.city}
              </span>
            </>
          )}
        </span>

        <div className={styles.actions}>
          <div className={styles.swatches} role="radiogroup" aria-label="Colour palette">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={palette === p.id}
                aria-label={p.label}
                title={p.label}
                className={styles.swatch}
                style={{ ["--sw" as string]: p.swatch }}
                onClick={() => onPalette(p.id)}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.icon}
            onClick={onToggleMode}
            aria-label={mode === "dark" ? "Switch windows and pages to light mode" : "Switch windows and pages to dark mode"}
            title={mode === "dark" ? "Light mode" : "Dark mode"}
          >
            {mode === "dark" ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
              </svg>
            )}
          </button>
          <a href="/cv" className={styles.cv}>
            View CV
          </a>
        </div>
      </div>
    </header>
  );
}
