"use client";

import { useState } from "react";
import { skills, type SkillCategory } from "@/data/profile";
import styles from "./Panels.module.css";

type Tab = "All" | SkillCategory;
const TABS: Tab[] = ["All", "Industry Knowledge", "Tools & Technologies"];

/** The skills list styled as a small spreadsheet: select a row to see it in the formula bar. */
export default function SkillsSheet() {
  const [tab, setTab] = useState<Tab>("All");
  const [selected, setSelected] = useState<string | null>(null);

  const rows = tab === "All" ? skills : skills.filter((s) => s.category === tab);
  const index = rows.findIndex((s) => s.name === selected);
  const current = index >= 0 ? rows[index] : null;

  return (
    <div className={styles.sheetWrap}>
      <div className={styles.formulaBar} aria-live="polite">
        <span className={styles.ref}>{current ? `A${index + 2}` : "A1"}</span>
        <span className={styles.fx}>fx</span>
        <span className={styles.formulaText}>
          {current ? (
            <>
              {current.name}
              <span className={styles.formulaNote}>
                {" "}
                · {current.category}
                {current.usedAt ? ` · used as ${current.usedAt}` : ""}
              </span>
            </>
          ) : (
            <>
              =COUNTA(A2:A{rows.length + 1}) <span className={styles.formulaNote}>→ {rows.length} skills</span>
            </>
          )}
        </span>
      </div>

      <div className={styles.gridScroll}>
        <table className={styles.grid}>
          <thead>
            <tr>
              <th className={styles.corner} aria-hidden="true" />
              <th scope="col">A · Skill</th>
              <th scope="col">B · Category</th>
              <th scope="col">C · Used at</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => {
              const isSel = s.name === selected;
              return (
                <tr key={s.name} className={isSel ? styles.selRow : undefined}>
                  <th scope="row" className={styles.rowHead}>
                    {i + 2}
                  </th>
                  <td>
                    <button
                      type="button"
                      className={styles.cellBtn}
                      aria-pressed={isSel}
                      onClick={() => setSelected(isSel ? null : s.name)}
                    >
                      {s.name}
                    </button>
                  </td>
                  <td>
                    <span className={s.category === "Industry Knowledge" ? styles.pillA : styles.pillB}>
                      {s.category}
                    </span>
                  </td>
                  <td className={styles.dim}>{s.usedAt ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filter skills">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={styles.tab}
            onClick={() => {
              setTab(t);
              setSelected(null);
            }}
          >
            {t}
          </button>
        ))}
        <span className={styles.statusBar}>Count: {rows.length}</span>
      </div>
    </div>
  );
}
