"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { profile } from "@/data/profile";
import { PANELS, isPanelId, type PanelId } from "@/lib/panels";
import { getMode, getPalette, setMode, setPalette, type Mode, type PaletteId } from "@/lib/theme";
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
import Island from "./Island";
import styles from "./Workspace.module.css";

// The 3D scene is large, so it loads separately and only in the browser.
const BadgeLanyard = dynamic(() => import("@/components/lanyard/BadgeLanyard"), { ssr: false });
const OfficeView = dynamic(() => import("@/components/office/OfficeScene"), {
  ssr: false,
  loading: () => <div className={cmd.booting}>Opening the office…</div>,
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
      <Island palette={palette} onPalette={choosePalette} mode={mode} onToggleMode={toggleLamp} onHome={closePanel} />

      <main className={styles.hero}>
        {/* Not shown on screen (the header and windows already say who and what), but kept for
            search engines and screen readers, which need a main heading. */}
        <h1 className="sr-only">
          {profile.name}, {profile.title} at {profile.company}: {profile.headline} {profile.headlineAccent}{" "}
          {profile.subline}
        </h1>

        {webgl === false ? (
          <StaticConsole onOpen={openPanel} caseLogCount={caseLogCount} />
        ) : webgl ? (
          <OfficeView
            onOpen={openPanel}
            onOrb={onHeadset}
            speaking={speech.speaking}
            caseLogCount={caseLogCount}
          />
        ) : (
          <div className={cmd.booting}>Opening the office…</div>
        )}

        {webgl && <BadgeLanyard />}
      </main>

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
