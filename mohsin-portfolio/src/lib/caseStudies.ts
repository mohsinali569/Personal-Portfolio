import { caseStudies, type CaseStudy } from "@/data/caseStudies";

/**
 * Drafts show only in `npm run dev`, or when SHOW_DRAFTS=1 is set (e.g. to preview a build locally).
 * They are never part of a normal production build, so placeholder text can't go live.
 */
export const SHOW_DRAFTS = process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "1";

export function visibleCaseStudies(): CaseStudy[] {
  return caseStudies.filter((c) => SHOW_DRAFTS || !c.draft);
}

export function findCaseStudy(slug: string): CaseStudy | undefined {
  return visibleCaseStudies().find((c) => c.slug === slug);
}

/** "01", "02"… in the order they appear on the /work page */
export function caseNumber(slug: string): string {
  const i = visibleCaseStudies().findIndex((c) => c.slug === slug);
  return String(i + 1).padStart(2, "0");
}
