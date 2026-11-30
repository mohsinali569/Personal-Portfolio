"use client";

import { useEffect, useState } from "react";

export interface SceneColors {
  /** Accent light of the current palette and mode */
  neon: string;
  /** Studio background of the current palette and mode */
  space: string;
  /** true in dark mode (dark studio), false in light mode (bright studio) */
  dark: boolean;
}

const FALLBACK: SceneColors = { neon: "#1f4e8c", space: "#e8edf4", dark: false };

function read(): SceneColors {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const v = (name: string, fb: string) => css.getPropertyValue(name).trim() || fb;
  return {
    neon: v("--scene-accent", FALLBACK.neon),
    space: v("--scene-bg", FALLBACK.space),
    dark: root.getAttribute("data-theme") === "dark",
  };
}

/**
 * The current scene colours as plain hex strings, for the 3D scene (which CSS can't reach).
 * Updates whenever the palette or light/dark mode changes on <html>.
 */
export function useSceneColors(): SceneColors {
  const [colors, setColors] = useState<SceneColors>(FALLBACK);

  useEffect(() => {
    setColors(read());
    const obs = new MutationObserver(() => setColors(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette", "data-theme"] });
    return () => obs.disconnect();
  }, []);

  return colors;
}
