"use client";

import { useEffect, useState } from "react";

export interface SceneColors {
  /** Bright glow colour of the current palette */
  neon: string;
  /** Deep-space background of the current palette */
  space: string;
}

const FALLBACK: SceneColors = { neon: "#3da9ff", space: "#040811" };

function read(): SceneColors {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fb: string) => css.getPropertyValue(name).trim() || fb;
  return { neon: v("--neon", FALLBACK.neon), space: v("--space", FALLBACK.space) };
}

/**
 * The current palette's scene colours as plain hex strings, for the 3D scene (which CSS can't reach).
 * Updates whenever the palette changes on <html>. The scene is always dark, so light/dark mode doesn't matter.
 */
export function useSceneColors(): SceneColors {
  const [colors, setColors] = useState<SceneColors>(FALLBACK);

  useEffect(() => {
    setColors(read());
    const obs = new MutationObserver(() => setColors(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });
    return () => obs.disconnect();
  }, []);

  return colors;
}
