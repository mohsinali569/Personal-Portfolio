import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import { profile, skills } from "@/data/profile";
import { PALETTES } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${profile.name} · ${profile.title}`,
  description: profile.tagline,
  keywords: [profile.name, profile.title, "Customer Service", "Account Management", "Data Analysis", "Portfolio"],
  alternates: { canonical: "/" },
  // The preview image comes from src/app/opengraph-image.tsx.
  openGraph: {
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
    url: "/",
    siteName: profile.name,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
  },
};

// Structured data so Google understands who this page is about.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  description: profile.tagline,
  url: SITE_URL,
  image: `${SITE_URL}${profile.photo}`,
  email: `mailto:${profile.email}`,
  worksFor: { "@type": "Organization", name: profile.company },
  address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "PK" },
  knowsAbout: skills.map((s) => s.name),
  sameAs: profile.socials.map((s) => s.href),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8edf4" },
    { media: "(prefers-color-scheme: dark)", color: "#121a26" },
  ],
};

// Runs before the page paints, so the saved palette and light/dark mode apply without a flash.
const themeScript = `(function(){try{var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('clocked-in')==='1')d.classList.add('clocked-in')}catch(e){}var p=localStorage.getItem('palette');if(${JSON.stringify(
  PALETTES.map((p) => p.id),
)}.indexOf(p)<0)p='navy';d.setAttribute('data-palette',p);var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.setAttribute('data-theme',t)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-palette="navy" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
