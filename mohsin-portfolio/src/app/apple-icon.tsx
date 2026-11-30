import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iPhone / iPad. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f4e8c",
          color: "#ffffff",
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: -3,
        }}
      >
        MA
      </div>
    ),
    size,
  );
}
