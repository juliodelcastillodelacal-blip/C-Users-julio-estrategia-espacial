"use client";

import { motion } from "framer-motion";

/** Planeta animado (CSS) — Three.js opcional en fase posterior */
export function PlanetView() {
  return (
    <div className="relative flex aspect-square max-h-[280px] w-full max-w-[280px] items-center justify-center">
      <motion.div
        className="absolute h-[85%] w-[85%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #4dd4ff 0%, #1a5a6a 40%, #0a2030 70%, #030508 100%)",
          boxShadow: "0 0 60px rgba(77, 212, 255, 0.35), inset -20px -20px 40px rgba(0,0,0,0.5)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute h-full w-full rounded-full border border-hud-cyan/20"
        animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <div className="absolute -right-2 top-1/4 h-3 w-3 rounded-full bg-hud-dim shadow-glow" title="Satélite" />
    </div>
  );
}
