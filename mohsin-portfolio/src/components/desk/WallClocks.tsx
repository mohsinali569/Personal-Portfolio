"use client";

import { useEffect, useState } from "react";
import styles from "./WallClocks.module.css";

interface Time {
  h: number;
  m: number;
  s: number;
}

function timeIn(timeZone: string | undefined, now: Date): Time {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

function label(t: Time) {
  const h12 = t.h % 12 || 12;
  return `${h12}:${String(t.m).padStart(2, "0")} ${t.h < 12 ? "AM" : "PM"}`;
}

function Clock({ time, name, digital }: { time: Time | null; name: string; digital: string }) {
  const hourDeg = time ? (time.h % 12) * 30 + time.m * 0.5 : 0;
  const minDeg = time ? time.m * 6 + time.s * 0.1 : 0;
  const secDeg = time ? time.s * 6 : 0;

  return (
    <figure className={styles.clock}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="47" className={styles.rim} />
        <circle cx="50" cy="50" r="42" className={styles.face} />
        {[...Array(12)].map((_, i) => (
          <line
            key={i}
            x1="50"
            y1={i % 3 === 0 ? 12 : 13.5}
            x2="50"
            y2="17"
            className={i % 3 === 0 ? styles.tickMajor : styles.tick}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        {time && (
          <>
            <line x1="50" y1="54" x2="50" y2="29" className={styles.hour} transform={`rotate(${hourDeg} 50 50)`} />
            <line x1="50" y1="56" x2="50" y2="20" className={styles.minute} transform={`rotate(${minDeg} 50 50)`} />
            <line x1="50" y1="58" x2="50" y2="17" className={styles.second} transform={`rotate(${secDeg} 50 50)`} />
          </>
        )}
        <circle cx="50" cy="50" r="2.6" className={styles.pivot} />
      </svg>
      <figcaption>
        <span className={styles.name}>{name}</span>
        <span className={styles.digital}>{digital}</span>
      </figcaption>
    </figure>
  );
}

/** Two wall clocks: Mohsin's local time and the visitor's, plus how far apart they are. */
export default function WallClocks({ timeZone, city }: { timeZone: string; city: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const there = now ? timeIn(timeZone, now) : null;
  const here = now ? timeIn(undefined, now) : null;

  let gap = "";
  if (there && here) {
    let diff = there.h * 60 + there.m - (here.h * 60 + here.m);
    if (diff > 720) diff -= 1440;
    if (diff < -720) diff += 1440;
    const hrs = Math.abs(diff) / 60;
    const amount = Number.isInteger(hrs) ? `${hrs}h` : `${hrs.toFixed(1)}h`;
    gap = diff === 0 ? "Same time zone as you" : `${city} is ${amount} ${diff > 0 ? "ahead of" : "behind"} you`;
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.pair}>
        <Clock time={there} name={city} digital={there ? label(there) : "--:--"} />
        <Clock time={here} name="Your time" digital={here ? label(here) : "--:--"} />
      </div>
      <p className={styles.gap} aria-live="off">
        {gap || " "}
      </p>
    </div>
  );
}
