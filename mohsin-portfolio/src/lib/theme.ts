export type Mode = "light" | "dark";

export const PALETTES = [
  { id: "navy", label: "Navy", swatch: "#1f4e8c" },
  { id: "teal", label: "Teal", swatch: "#0f6e66" },
  { id: "graphite", label: "Graphite & amber", swatch: "#9a5b0c" },
  { id: "forest", label: "Forest", swatch: "#2f6b4f" },
] as const;

export type PaletteId = (typeof PALETTES)[number]["id"];

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — the change still applies for this visit */
  }
}

export function getMode(): Mode {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function setMode(mode: Mode) {
  document.documentElement.setAttribute("data-theme", mode);
  save("theme", mode);
}

export function getPalette(): PaletteId {
  const p = document.documentElement.getAttribute("data-palette");
  return (PALETTES.find((x) => x.id === p)?.id ?? "navy") as PaletteId;
}

export function setPalette(id: PaletteId) {
  document.documentElement.setAttribute("data-palette", id);
  save("palette", id);
}
