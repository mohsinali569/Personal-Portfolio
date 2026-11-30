import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: "2rem" }}>
      <div>
        <p className="mono" style={{ color: "var(--muted)", letterSpacing: "0.1em" }}>
          TICKET #404 · NOT FOUND
        </p>
        <p style={{ fontSize: "clamp(2rem, 6vw, 3rem)", fontWeight: 750, margin: "0.5rem 0 1rem", lineHeight: 1.1 }}>
          This page isn&apos;t on my desk.
        </p>
        <Link href="/" className="btn btn-primary">
          Back to the desk →
        </Link>
      </div>
    </main>
  );
}
