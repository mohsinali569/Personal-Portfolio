"use client";

import { useEffect, useState } from "react";
import Lanyard from "./Lanyard";
import styles from "./BadgeLanyard.module.css";

/**
 * Mohsin's ID badge hanging over the right side of the office.
 * Drag the card to swing it, tap it to flip it over. Everywhere else, clicks and drags
 * go straight through to the 3D office behind it.
 */
export default function BadgeLanyard() {
  // On phones the badge hangs at the right edge, smaller, so the office stays visible.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const sync = () => setPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className={styles.wrap}>
      <Lanyard
        passThrough
        frontImage="/lanyard/card-front.svg"
        backImage="/lanyard/card-back.svg"
        strapImage="/lanyard/strap.svg"
        orientation="portrait"
        finish="glossy"
        metal="silver"
        cornerRadius={0.3}
        size={phone ? 0.36 : 0.5}
        anchor={phone ? "right" : "center"}
        strapLength={0.62}
        strapWidth={0.65}
        gravity={1}
        damping={0.5}
        elasticity={0.5}
        breeze={0.5}
      />
    </div>
  );
}
