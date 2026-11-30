"use client";

import { profile, skills, stats, experience } from "@/data/profile";
import type { Mode } from "@/lib/theme";
import type { PanelId } from "@/lib/panels";
import WallClocks from "./WallClocks";
import styles from "./DeskScene.module.css";

interface Props {
  onOpen: (id: PanelId) => void;
  onToggleLamp: () => void;
  onSpeak: () => void;
  speaking: boolean;
  mode: Mode;
}

const NOTE_COLORS = ["var(--sticky)", "var(--sticky-2)", "var(--sticky-3)"];

export default function DeskScene({ onOpen, onToggleLamp, onSpeak, speaking, mode }: Props) {
  const lampOn = mode === "light";
  const job = experience[0];

  return (
    <section className={styles.scene} aria-label="Mohsin's desk. Each object opens a section.">
      {/* ---------- Wall ---------- */}
      <div className={`container ${styles.wall}`}>
        <div className={styles.pinboard} aria-label="Pinboard">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={styles.sticky}
              style={{ background: NOTE_COLORS[i % NOTE_COLORS.length], ["--r" as string]: `${[-3, 2, -1.5][i % 3]}deg` }}
            >
              <span className={styles.pin} aria-hidden="true" />
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
          {job && (
            <div className={`${styles.sticky} ${styles.stickyWide}`} style={{ ["--r" as string]: "1.5deg" }}>
              <span className={styles.pin} aria-hidden="true" />
              <span className={styles.todo}>Today&apos;s list</span>
              <ul>
                {job.highlights.slice(0, 3).map((h) => (
                  <li key={h}>{h.split(" ").slice(0, 4).join(" ")}…</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <WallClocks timeZone={profile.timeZone} city={profile.city} />
      </div>

      {/* ---------- Desk ---------- */}
      <div className={styles.deskWrap}>
        <span className={styles.swipe} aria-hidden="true">swipe along the desk →</span>
        <div className={`container ${styles.row}`}>
          {/* ID badge -> About */}
          <button type="button" className={`${styles.obj} ${styles.badge}`} onClick={() => onOpen("about")}>
            <span className={styles.badgeArt}>
              <svg viewBox="0 0 120 190" aria-hidden="true">
                <path d="M38 0 L58 62 M82 0 L62 62" className={styles.strap} />
                <rect x="50" y="56" width="20" height="14" rx="3" fill="#9aa3ad" />
                <rect x="14" y="66" width="92" height="122" rx="9" className={styles.card} />
                <rect x="14" y="66" width="92" height="26" rx="9" className={styles.cardHead} />
                <rect x="14" y="80" width="92" height="12" className={styles.cardHead} />
                <text x="60" y="84" textAnchor="middle" className={styles.cardCo}>
                  {profile.company.toUpperCase()}
                </text>
                <circle cx="60" cy="118" r="22" className={styles.cardRing} />
                <text x="60" y="153" textAnchor="middle" className={styles.cardName}>
                  {profile.name.toUpperCase()}
                </text>
                <text x="60" y="164" textAnchor="middle" className={styles.cardRole}>
                  {profile.title}
                </text>
                {[...Array(14)].map((_, i) => (
                  <rect key={i} x={30 + i * 4.4} y="171" width={i % 3 === 0 ? 2.4 : 1.2} height="9" className={styles.barcode} />
                ))}
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.photo} alt="" className={styles.badgePhoto} />
            </span>
            <span className={styles.tag}>about me</span>
          </button>

          {/* Headset -> spoken intro */}
          <button
            type="button"
            className={`${styles.obj} ${styles.headset}`}
            onClick={onSpeak}
            aria-pressed={speaking}
            aria-label={speaking ? "Stop the spoken intro" : "Play a spoken intro"}
          >
            <span className={`${styles.eq} ${speaking ? styles.eqOn : ""}`} aria-hidden="true">
              <i /><i /><i /><i /><i />
            </span>
            <svg viewBox="0 0 140 110" aria-hidden="true">
              <path d="M22 78 C22 22, 118 22, 118 78" className={styles.band} />
              <rect x="10" y="64" width="26" height="40" rx="11" className={styles.cup} />
              <rect x="104" y="64" width="26" height="40" rx="11" className={styles.cup} />
              <rect x="16" y="70" width="14" height="28" rx="6" className={styles.cushion} />
              <rect x="110" y="70" width="14" height="28" rx="6" className={styles.cushion} />
              <path d="M24 102 C 34 112, 56 112, 66 104" className={styles.boom} />
              <circle cx="68" cy="103" r="5" className={styles.mic} />
            </svg>
            <span className={styles.tag}>{speaking ? "speaking…" : "hear my intro"}</span>
          </button>

          {/* Monitor -> Skills spreadsheet */}
          <button type="button" className={`${styles.obj} ${styles.monitor}`} onClick={() => onOpen("skills")}>
            <span className={styles.bezel} aria-hidden="true">
              <span className={styles.screen}>
                <span className={styles.appBar}>
                  <span>Skills.xlsx</span>
                  <span className={styles.appDots}><i /><i /><i /></span>
                </span>
                <span className={styles.formula}>
                  <b>fx</b> =COUNTA(Skills) <span className={styles.formulaVal}>{skills.length}</span>
                </span>
                <span className={styles.sheet}>
                  <span className={styles.colHead} />
                  <span className={styles.colHead}>A</span>
                  <span className={styles.colHead}>B</span>
                  {skills.slice(0, 5).map((s, i) => (
                    <span key={s.name} className={styles.sheetRow}>
                      <span className={styles.rowNum}>{i + 1}</span>
                      <span className={`${styles.cell} ${i === 1 ? styles.cellActive : ""}`}>{s.name}</span>
                      <span className={styles.cell}>{s.category === "Industry Knowledge" ? "Industry" : "Tools"}</span>
                    </span>
                  ))}
                </span>
              </span>
            </span>
            <span className={styles.neck} aria-hidden="true" />
            <span className={styles.foot} aria-hidden="true" />
            <span className={styles.tag}>open my skills sheet</span>
          </button>

          {/* Clipboard -> Experience */}
          <button type="button" className={`${styles.obj} ${styles.clipboard}`} onClick={() => onOpen("experience")}>
            <span className={styles.board} aria-hidden="true">
              <span className={styles.clip} />
              <span className={styles.paper}>
                <span className={styles.paperHead}>TICKET LOG</span>
                {experience.map((e) => (
                  <span key={e.role + e.company} className={styles.paperTitle}>
                    {e.role}
                  </span>
                ))}
                {(job?.highlights ?? []).slice(0, 3).map((h) => (
                  <span key={h} className={styles.paperLine}>
                    <i />
                    <span />
                  </span>
                ))}
                <span className={styles.stamp}>{job?.end === "Present" ? "IN PROGRESS" : "RESOLVED"}</span>
              </span>
            </span>
            <span className={styles.tag}>experience</span>
          </button>

          {/* Desk phone -> Contact */}
          <button type="button" className={`${styles.obj} ${styles.phone}`} onClick={() => onOpen("contact")}>
            <svg viewBox="0 0 170 120" aria-hidden="true">
              <path d="M18 112 L34 40 H136 L152 112 Z" className={styles.phoneBody} />
              <path d="M22 44 C 20 24, 36 20, 46 26 L 124 26 C 134 20, 150 24, 148 44 C 146 54, 128 54, 126 44 L 44 44 C 42 54, 24 54, 22 44 Z" className={styles.handset} />
              <rect x="52" y="52" width="66" height="18" rx="3" className={styles.lcd} />
              <text x="85" y="64.5" textAnchor="middle" className={styles.lcdText}>AVAILABLE</text>
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect key={`${r}${c}`} x={62 + c * 17} y={76 + r * 8.5} width="12" height="5.5" rx="1.5" className={styles.key} />
                )),
              )}
              <circle cx="136" cy="60" r="4" className={styles.led} />
            </svg>
            <span className={styles.tag}>call me</span>
          </button>

          {/* Mug (decorative) */}
          <span className={`${styles.obj} ${styles.mug}`} aria-hidden="true">
            <svg viewBox="0 0 80 100">
              <path d="M28 34 c-6 -8 6 -12 0 -22" className={styles.steam} />
              <path d="M40 34 c-6 -8 6 -12 0 -22" className={`${styles.steam} ${styles.steam2}`} />
              <path d="M52 34 c-6 -8 6 -12 0 -22" className={`${styles.steam} ${styles.steam3}`} />
              <path d="M62 52 h6 a10 10 0 0 1 0 22 h-6" className={styles.handle} />
              <rect x="14" y="40" width="50" height="56" rx="8" className={styles.mugBody} />
              <rect x="14" y="56" width="50" height="10" className={styles.mugBand} />
            </svg>
          </span>

          {/* Lamp -> light / dark mode */}
          <button
            type="button"
            className={`${styles.obj} ${styles.lamp} ${lampOn ? styles.lampOn : ""}`}
            onClick={onToggleLamp}
            aria-pressed={lampOn}
            aria-label={lampOn ? "Switch the lamp off (dark mode)" : "Switch the lamp on (light mode)"}
          >
            <svg viewBox="0 0 150 200" aria-hidden="true">
              <defs>
                <linearGradient id="lamp-beam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff3c4" stopOpacity="0.75" />
                  <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M30 70 L-40 200 H96 Z" fill="url(#lamp-beam)" className={styles.beam} />
              <ellipse cx="110" cy="192" rx="32" ry="7" className={styles.lampBase} />
              <path d="M110 188 L 96 112 L 52 58" className={styles.arm} />
              <circle cx="96" cy="112" r="5" className={styles.joint} />
              <path d="M58 40 L 18 62 L 40 86 L 66 56 Z" className={styles.shade} />
              <ellipse cx="29" cy="74" rx="9" ry="5" transform="rotate(-48 29 74)" className={styles.bulb} />
            </svg>
            <span className={styles.tag}>{lampOn ? "lights off" : "lights on"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
