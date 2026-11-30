/** The pop-up windows on the desk. Each id is also its URL hash, e.g. /#skills. */
export const PANELS = [
  { id: "about", object: "Profile", title: "About me", label: "About" },
  { id: "skills", object: "Skills", title: "Skills", label: "Skills" },
  { id: "experience", object: "Career", title: "Experience", label: "Experience" },
  { id: "contact", object: "Contact", title: "Raise a ticket", label: "Contact" },
] as const;

export type PanelId = (typeof PANELS)[number]["id"];

export function isPanelId(value: string): value is PanelId {
  return PANELS.some((p) => p.id === value);
}
