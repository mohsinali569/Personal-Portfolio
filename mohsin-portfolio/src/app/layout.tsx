import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import { profile } from "@/data/profile";
import { PALETTES } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to your live domain after deploying (e.g. on Vercel)
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: `${profile.name} · ${profile.title}`,
  description: profile.tagline,
  keywords: [profile.name, profile.title, "Customer Service", "Account Management", "Data Analysis", "Portfolio"],
  openGraph: {
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
    images: [profile.photo],
    type: "website",
  },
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
      </head>
      <body>{children}</body>
    </html>
  );
}
