"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Panel.module.css";

interface Props {
  id: string;
  /** Small label naming the desk object, e.g. "Skills.xlsx" */
  tag: string;
  title: string;
  open: boolean;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}

/**
 * A modal window built on the native <dialog>, which handles focus trapping and Esc.
 * The content stays in the page while closed, so search engines can still read it.
 */
export default function Panel({ id, tag, title, open, onClose, wide, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) document.body.style.overflow = "";
  }, [open]);

  return (
    <dialog
      ref={ref}
      id={`panel-${id}`}
      className={`${styles.dialog} ${wide ? styles.wide : ""}`}
      aria-labelledby={`panel-${id}-title`}
      onClose={onClose}
      onClick={(e) => {
        // A click on the dialog element itself (not its content) is a click on the backdrop.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.window}>
        <header className={styles.bar}>
          <span className={styles.tag}>{tag}</span>
          <h2 id={`panel-${id}-title`} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
