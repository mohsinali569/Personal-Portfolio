import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile, skills } from "@/data/profile";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#1f4e8c";
const INK = "#18202b";
const MUTED = "#5a6472";

/** The preview card shown when the site link is shared (LinkedIn, WhatsApp, X, Slack…). */
export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), "public", "profile.jpg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#e8edf4",
          padding: 56,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 56,
            padding: "48px 56px",
            background: "#ffffff",
            borderRadius: 28,
            borderLeft: `14px solid ${NAVY}`,
            boxShadow: "0 20px 50px rgba(20,28,40,0.15)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            width={300}
            height={300}
            alt=""
            style={{ borderRadius: 150, border: `8px solid ${NAVY}` }}
          />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: 24, color: MUTED, letterSpacing: 4, marginBottom: 14 }}>
              {profile.company.toUpperCase()} · {profile.city.toUpperCase()}
            </div>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 800, color: INK, lineHeight: 1.05 }}>
              {profile.name}
            </div>
            <div style={{ display: "flex", fontSize: 38, color: NAVY, fontWeight: 700, marginTop: 10 }}>
              {profile.title}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 34 }}>
              {skills.slice(0, 4).map((s) => (
                <div
                  key={s.name}
                  style={{
                    display: "flex",
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#eef2f8",
                    color: INK,
                    fontSize: 22,
                  }}
                >
                  {s.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
