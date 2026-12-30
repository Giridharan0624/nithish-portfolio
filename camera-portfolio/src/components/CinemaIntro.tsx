"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function CinemaIntro({
  name = "NITHISH WARAN S",
  onComplete,
}: {
  name?: string;
  onComplete?: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const [frameCount, setFrameCount] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 1250;

    const ticker = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(1, elapsed / duration);
      setFrameCount(Math.round(pct * 24));
      if (pct >= 1) window.clearInterval(ticker);
    }, 40);

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1850);

    return () => {
      window.clearInterval(ticker);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinema-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#080809] pointer-events-auto"
          aria-label="Opening cinema sequence"
        >
          {/* Top & bottom shutter blades */}
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            className="absolute top-0 left-0 right-0 h-1/2 bg-[#080809] border-b border-[#f4f1ec]/[0.06]"
          />
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#080809] border-t border-[#f4f1ec]/[0.06]"
          />

          {/* Corner viewfinder reticles */}
          <motion.div
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-6 md:inset-12"
          >
            <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-[#c8a96b]/60" />
            <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-[#c8a96b]/60" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#c8a96b]/60" />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#c8a96b]/60" />

            <div className="absolute top-1 left-8 font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#94908a] flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e04f33] animate-pulse shadow-[0_0_8px_#e04f33]" />
              REC
            </div>
            <div className="absolute top-1 right-8 font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#c8a96b]">
              00:00:00:{String(frameCount).padStart(2, "0")}
            </div>
            <div className="absolute bottom-1 left-8 font-mono-tech text-[9px] uppercase tracking-[0.24em] text-[#57544f]">
              24.000 FPS · 180° · 2.39:1
            </div>
            <div className="absolute bottom-1 right-8 font-mono-tech text-[9px] uppercase tracking-[0.24em] text-[#57544f]">
              ISO 800 · T1.5
            </div>
          </motion.div>

          {/* Center Iris + Title */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            <motion.svg
              width="86"
              height="86"
              viewBox="0 0 100 100"
              fill="none"
              initial={{ rotate: -65, scale: 0.72, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6"
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                stroke="#f4f1ec"
                strokeWidth="1"
                strokeOpacity="0.2"
              />
              <circle
                cx="50"
                cy="50"
                r="34"
                stroke="#c8a96b"
                strokeWidth="1.2"
                strokeDasharray="6 6"
                strokeOpacity="0.65"
              />
              {/* Iris blades */}
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <line
                  key={deg}
                  x1="50"
                  y1="50"
                  x2="50"
                  y2="14"
                  stroke="#c8a96b"
                  strokeWidth="1"
                  strokeOpacity="0.55"
                  transform={`rotate(${deg} 50 50) translate(10 0)`}
                />
              ))}
              <circle cx="50" cy="50" r="10" stroke="#f4f1ec" strokeWidth="1.4" />
              <circle cx="50" cy="50" r="2.5" fill="#c8a96b" />
            </motion.svg>

            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="font-mono-tech text-[10px] uppercase tracking-[0.38em] text-[#c8a96b]"
              >
                Cinematographer &amp; Editor
              </motion.p>
            </div>

            <div className="overflow-hidden mt-2">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-5xl sm:text-7xl tracking-[0.08em] text-[#f4f1ec] leading-none"
              >
                {name}
              </motion.h1>
            </div>

            {/* Exposure sweep progress bar */}
            <div className="mt-7 h-[1.5px] w-44 overflow-hidden bg-[#f4f1ec]/10">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-transparent via-[#c8a96b] to-[#f4f1ec]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
