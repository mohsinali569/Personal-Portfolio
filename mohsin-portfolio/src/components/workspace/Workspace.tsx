"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { profile } from "@/data/profile";
import { PANELS, isPanelId, type PanelId } from "@/lib/panels";
import { PALETTES, getMode, getPalette, setMode, setPalette, type Mode, type PaletteId } from "@/lib/theme";
import { useSpeech } from "@/hooks/useSpeech";
import DeskScene from "@/components/desk/DeskScene";
import Panel from "@/components/panels/Panel";
import AboutPanel from "@/components/panels/AboutPanel";
import SkillsSheet from "@/components/panels/SkillsSheet";
import TicketLog from "@/components/panels/TicketLog";
import ContactPanel from "@/components/panels/ContactPanel";
import Loader from "./Loader";
import styles from "./Workspace.module.css";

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

  // Sync with the theme script, and open a panel from the URL hash (e.g. /#skills).
  useEffect(() => {
    setModeState(getMode());
    setPaletteState(getPalette());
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

  // Without speech support, the headset opens the About panel instead.
  const onHeadset = speech.supported ? speech.toggle : () => openPanel("about");

  return (
    <>
      <Loader />

      <header className={styles.topbar}>
        <div className={`container ${styles.topInner}`}>
          <a
            href="#"
            className={styles.brand}
            aria-label={`${profile.name}, ${profile.title}: back to the desk`}
            onClick={(e) => {
              e.preventDefault();
              closePanel();
            }}
          >
            <span className={styles.monogram} aria-hidden="true">
              MA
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
              aria-label={mode === "dark" ? "Turn the lamp on (light mode)" : "Turn the lamp off (dark mode)"}
            >
              {mode === "dark" ? "Lamp on" : "Lamp off"}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className={`container ${styles.intro}`}>
          <div>
            {profile.availability && (
              <p className={styles.status}>
                <span className={styles.dot} aria-hidden="true" />
                {profile.availability}
              </p>
            )}
            <h1 className={styles.title}>
              Keeping customers happy and accounts <span className={styles.accent}>in order.</span>
            </h1>
          </div>
          <p className={styles.lede}>
            {profile.tagline}{" "}
            <span className={styles.hint}>This is my desk. Click anything on it to look around.</span>
          </p>
        </section>

        <DeskScene
          onOpen={openPanel}
          onToggleLamp={toggleLamp}
          onSpeak={onHeadset}
          speaking={speech.speaking}
          mode={mode}
        />

        <nav className={`container ${styles.dock}`} aria-label="Sections">
          {PANELS.map((p) => (
            <button key={p.id} type="button" className={styles.dockItem} onClick={() => openPanel(p.id)}>
              <span className={styles.dockObject}>{p.object}</span>
              <span className={styles.dockLabel}>{p.label}</span>
            </button>
          ))}
          {caseLogCount > 0 && (
            <a href="/work" className={styles.dockItem}>
              <span className={styles.dockObject}>Archive</span>
              <span className={styles.dockLabel}>Case logs ({caseLogCount})</span>
            </a>
          )}
          <button type="button" className={styles.dockItem} onClick={onHeadset} aria-pressed={speech.speaking}>
            <span className={styles.dockObject}>Headset</span>
            <span className={styles.dockLabel}>{speech.speaking ? "Stop intro" : "Hear my intro"}</span>
          </button>
        </nav>
      </main>

      <footer className={`container ${styles.footer}`}>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>{profile.location}</span>
      </footer>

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
