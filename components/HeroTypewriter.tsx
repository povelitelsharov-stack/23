"use client";

import { useEffect, useState } from "react";

const phrases = [
  "Explore premium listings from trusted sellers.",
  "Find rare products from verified creators.",
  "Discover secure deals with peer reviews.",
];

export const HeroTypewriter = () => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");

  useEffect(() => {
    const phrase = phrases[index];
    const timeout = window.setTimeout(() => {
      if (phase === "typing") {
        setText(phrase.slice(0, text.length + 1));
        if (text.length + 1 === phrase.length) {
          setPhase("pausing");
        }
      } else if (phase === "pausing") {
        setPhase("deleting");
      } else if (phase === "deleting") {
        setText(phrase.slice(0, text.length - 1));
        if (text.length - 1 === 0) {
          setIndex((prev) => (prev + 1) % phrases.length);
          setPhase("typing");
        }
      }
    }, phase === "typing" ? 80 : phase === "deleting" ? 35 : 1200);

    return () => window.clearTimeout(timeout);
  }, [text, index, phase]);

  return <span className="block text-white">{text}<span className="inline-block h-6 align-middle border-r border-white/80 animate-pulse" /></span>;
};
