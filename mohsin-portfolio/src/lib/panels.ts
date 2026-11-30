/** The pop-up windows on the desk. Each id is also its URL hash, e.g. /#skills. */
export const PANELS = [
  { id: "about", object: "ID badge", title: "About me", label: "About" },
  { id: "skills", object: "Skills.xlsx", title: "Skills", label: "Skills" },
  { id: "experience", object: "Ticket log", title: "Experience", label: "Experience" },
  { id: "contact", object: "Desk phone", title: "Raise a ticket", label: "Contact" },
] as const;

export type PanelId = (typeof PANELS)[number]["id"];

export function isPanelId(value: string): value is PanelId {
  return PANELS.some((p) => p.id === value);
}
