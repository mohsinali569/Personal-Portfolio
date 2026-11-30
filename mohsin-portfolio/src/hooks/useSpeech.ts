"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Reads text aloud with the browser's built-in speech synthesis.
 * `supported` is false until mounted, and stays false in browsers without speech.
 */
export function useSpeech(text: string) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const ok = "speechSynthesis" in window;
    setSupported(ok);
    return () => {
      if (ok) window.speechSynthesis.cancel();
    };
  }, []);

  const toggle = useCallback(() => {
    const synth = window.speechSynthesis;
    if (synth.speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }, [text]);

  return { supported, speaking, toggle };
}
