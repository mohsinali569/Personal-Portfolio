import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { visibleCaseStudies } from "@/lib/caseStudies";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const cases = visibleCaseStudies();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/cv`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...(cases.length
      ? [{ url: `${SITE_URL}/work`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 }]
      : []),
    ...cases.map((c) => ({
      url: `${SITE_URL}/work/${c.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
