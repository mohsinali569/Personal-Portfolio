"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { profile } from "@/data/profile";
import { PANELS, isPanelId, type PanelId } from "@/lib/panels";
import { PALETTES, getMode, getPalette, setMode, setPalette, type Mode, type PaletteId } from "@/lib/theme";
import { useSpeech } from "@/hooks/useSpeech";
import dynamic from "next/dynamic";
import StaticConsole from "@/components/command/StaticConsole";
import cmd from "@/components/command/command.module.css";
import Panel from "@/components/panels/Panel";
import AboutPanel from "@/components/panels/AboutPanel";
import SkillsSheet from "@/components/panels/SkillsSheet";
import TicketLog from "@/components/panels/TicketLog";
import ContactPanel from "@/components/panels/ContactPanel";
import Loader from "./Loader";
import styles from "./Workspace.module.css";

// The 3D scene is large, so it loads separately and only in the browser.
const CommandCenter = dynamic(() => import("@/components/command/CommandCenter"), {
  ssr: false,
  loading: () => <div className={cmd.booting}>BOOTING COMMAND CENTER…</div>,
});

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const PANEL_CONTENT: Record<PanelId, ReactNode> = {
  about: <AboutPanel />,
  skills: <SkillsSheet />,
  experience: <TicketLog />,
  contact: <ContactPanel />,
};

export default function Workspace({ caseLogCount = 0 }: { caseLogCount?: number }) {
  const [open, setOpen] = useState<PanelId | null>(null);
  const [mode, setModeState] = useState<Mode>("light");
  const [palette, setPaletteState] = useState<PaletteId>("navy");
  const speech = useSpeech(profile.intro);
  // null until checked in the browser; false shows flat holo-screens instead of the 3D scene
  const [webgl, setWebgl] = useState<boolean | null>(null);

  // Sync with the theme script, and open a panel from the URL hash (e.g. /#skills).
  useEffect(() => {
    setModeState(getMode());
    setPaletteState(getPalette());
    setWebgl(hasWebGL());
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      setOpen(isPanelId(h) ? h : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const openPanel = useCallback((id: PanelId) => {
    setOpen(id);
    history.replaceState(null, "", `#${id}`);
  }, []);

  const closePanel = useCallback(() => {
    setOpen(null);
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const toggleLamp = useCallback(() => {
    const next: Mode = getMode() === "dark" ? "light" : "dark";
    setMode(next);
    setModeState(next);
  }, []);

  const choosePalette = (id: PaletteId) => {
    setPalette(id);
    setPaletteState(id);
  };

  // Without speech support, the energy core opens the About panel instead.
  const onHeadset = speech.supported ? speech.toggle : () => openPanel("about");

  return (
    <>
      <Loader />

      <div className={styles.station}>
      <header className={styles.topbar}>
        <div className={`container ${styles.topInner}`}>
          <a
            href="#"
            className={styles.brand}
            aria-label={`${profile.name}, ${profile.title}: back to the command center`}
            onClick={(e) => {
              e.preventDefault();
              closePanel();
            }}
          >
            <span className={styles.monogram} aria-hidden="true">
              <span>MA</span>
            </span>
            <span>
              <strong>{profile.name}</strong>
              <span className={styles.brandSub}>{profile.title}</span>
            </span>
          </a>

          <div className={styles.controls}>
            <a href="/cv" className={styles.cvLink} title="Plain one-page CV">
              Quick CV
            </a>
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
                  onClick={() => choosePalette(p.id)}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.modeBtn}
              onClick={toggleLamp}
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
          </div>
        </div>
      </header>

      <main>
        <section className={`container ${styles.intro}`}>
          <div>
            <p className={styles.eyebrow}>
              <span>
                Operator · {profile.name} · {profile.company}
              </span>
              {profile.availability && (
                <span className={styles.status}>
                  <span className={styles.dot} aria-hidden="true" />
                  {profile.availability}
                </span>
              )}
            </p>
            <h1 className={styles.title}>
              Keeping customers happy and accounts <span className={styles.accent}>in order.</span>
            </h1>
          </div>
          <p className={styles.lede}>
            {profile.tagline}
            <span className={styles.hint}>Drag to look around · open any screen · tap the energy core</span>
          </p>
        </section>

        {webgl === false ? (
          <StaticConsole onOpen={openPanel} caseLogCount={caseLogCount} />
        ) : webgl ? (
          <CommandCenter
            onOpen={openPanel}
            onOrb={onHeadset}
            speaking={speech.speaking}
            caseLogCount={caseLogCount}
          />
        ) : (
          <div className={cmd.booting}>BOOTING COMMAND CENTER…</div>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={`container ${styles.footInner}`}>
          <span>
            © {new Date().getFullYear()} {profile.name} · {profile.location}
          </span>
          <nav className={styles.footLinks} aria-label="More">
            <a href="/cv">Quick CV</a>
            {caseLogCount > 0 && <a href="/work">Case logs</a>}
            {profile.socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label} ↗
              </a>
            ))}
          </nav>
          <span className={styles.footStatus}>
            <i aria-hidden="true" /> Station online
          </span>
        </div>
      </footer>
      </div>

      {PANELS.map((p) => (
        <Panel
          key={p.id}
          id={p.id}
          tag={p.object}
          title={p.title}
          open={open === p.id}
          onClose={closePanel}
          wide={p.id === "skills"}
        >
          {PANEL_CONTENT[p.id]}
        </Panel>
      ))}
    </>
  );
}
