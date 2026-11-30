/**
 * The public address of the site, used for link previews, the sitemap and Google data.
 * Order: NEXT_PUBLIC_SITE_URL (set this for a custom domain) → the production URL Vercel
 * provides automatically → localhost for development.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");
