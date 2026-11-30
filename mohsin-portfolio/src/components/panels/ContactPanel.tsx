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
 * Contact form styled as a support ticket. There is no backend: submitting opens the
 * visitor's email app with the ticket already written.
 */
export default function ContactPanel() {
  const uid = useId();
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState<string | null>(null);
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

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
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
    setTicket(id);
    const subject = encodeURIComponent(`[${id}] ${topic} · from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})\nTicket: ${id}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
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

      {ticket ? (
        <div className={styles.confirm} role="status">
          <p className={styles.confirmId}>Ticket {ticket}</p>
          <p>
            Your email app should now be open with the ticket written for you. Press send there and I&apos;ll get back
            to you soon.
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => setTicket(null)}>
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
            <span className={styles.note}>Opens in your email app</span>
            <button type="submit" className="btn btn-primary">
              Submit ticket →
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
