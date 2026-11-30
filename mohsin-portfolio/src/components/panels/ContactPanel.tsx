"use client";

import { useId, useState, type FormEvent } from "react";
import { profile } from "@/data/profile";
import styles from "./Panels.module.css";

const TOPICS = ["Customer support", "Account management", "Excel reporting & data", "Virtual assistance", "Something else"];

function ticketNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `MA-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Free form-to-email service. Get a key at https://web3forms.com (enter the inbox address),
 * then set NEXT_PUBLIC_WEB3FORMS_KEY in Vercel. The key is meant to be public.
 * Without a key, the form opens the visitor's email app instead.
 */
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "mailto" | "failed";

/** Contact form styled as a support ticket. */
export default function ContactPanel() {
  const uid = useId();
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [mailtoHref, setMailtoHref] = useState("");
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (String(data.get("botcheck") ?? "")) return; // hidden field only bots fill in
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const topic = String(data.get("topic") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setError("Please fill in your name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    const id = ticketNumber();
    const subject = `[${id}] ${topic} · from ${name}`;
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      `${message}\n\n— ${name} (${email})\nTicket: ${id}`,
    )}`;
    setTicket(id);
    setMailtoHref(mailto);

    if (!WEB3FORMS_KEY) {
      setStatus("mailto");
      window.location.href = mailto;
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject,
          from_name: `${profile.name} portfolio`,
          name,
          email,
          topic,
          message,
          ticket: id,
        }),
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean } | null;
      if (!res.ok || !json?.success) throw new Error("send failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("failed");
    }
  }

  function reset() {
    setTicket(null);
    setStatus("idle");
  }

  return (
    <div className={styles.contact}>
      <div className={styles.direct}>
        <button type="button" className={styles.emailBtn} onClick={copyEmail}>
          <span className={styles.emailText}>{profile.email}</span>
          <span className={styles.copy} aria-live="polite">
            {copied ? "Copied ✓" : "Copy"}
          </span>
        </button>
        {profile.phone && (
          <a href={`tel:${profile.phone}`} className="btn btn-ghost">
            {profile.phone}
          </a>
        )}
        {profile.socials.map((s) => (
          <a key={s.href} href={s.href} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
            {s.label} ↗
          </a>
        ))}
      </div>

      {ticket && status !== "idle" && status !== "sending" ? (
        <div className={`${styles.confirm} ${status === "failed" ? styles.confirmFailed : ""}`} role="status">
          <p className={styles.confirmId}>
            Ticket {ticket} · {status === "sent" ? "Sent ✓" : status === "failed" ? "Not sent" : "Ready in your email app"}
          </p>
          {status === "sent" && <p>Thanks! Your message is in my inbox and I&apos;ll get back to you soon.</p>}
          {status === "mailto" && (
            <p>
              Your email app should now be open with the ticket written for you. Press send there and I&apos;ll get
              back to you soon. Nothing opened? <a href={mailtoHref}>Try again</a> or copy my email above.
            </p>
          )}
          {status === "failed" && (
            <p>
              Something went wrong sending your message. You can <a href={mailtoHref}>send it from your email app</a>{" "}
              instead, or copy my email above.
            </p>
          )}
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Write another
          </button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.twoCol}>
            <label htmlFor={`${uid}-name`}>
              Your name
              <input id={`${uid}-name`} name="name" autoComplete="name" required />
            </label>
            <label htmlFor={`${uid}-email`}>
              Email
              <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required />
            </label>
          </div>
          <label htmlFor={`${uid}-topic`}>
            What do you need help with?
            <select id={`${uid}-topic`} name="topic" defaultValue={TOPICS[0]}>
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className={styles.honeypot}
          />
          <label htmlFor={`${uid}-message`}>
            Message
            <textarea id={`${uid}-message`} name="message" rows={5} required />
          </label>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.formFoot}>
            <span className={styles.note}>
              {WEB3FORMS_KEY ? "Goes straight to my inbox" : "Opens in your email app"}
            </span>
            <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Submit ticket →"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
