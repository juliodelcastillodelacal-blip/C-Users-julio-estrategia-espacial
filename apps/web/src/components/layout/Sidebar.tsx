"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { type GameSection, useGameStore } from "@/store/game-store";

const NAV: { id: GameSection; label: string; icon: string }[] = [
  { id: "overview", label: "Visión general", icon: "◎" },
  { id: "resources", label: "Recursos", icon: "◆" },
  { id: "facilities", label: "Instalaciones", icon: "▣" },
  { id: "research", label: "Investigación", icon: "◇" },
  { id: "shipyard", label: "Hangar", icon: "✦" },
  { id: "defense", label: "Defensa", icon: "⛊" },
  { id: "galaxy", label: "Galaxia", icon: "✧" },
  { id: "fleets", label: "Flotas", icon: "»" },
  { id: "empire", label: "Imperio", icon: "◉" },
  { id: "alliance", label: "Alianzas", icon: "⚔" },
];

export function Sidebar() {
  const { activeSection, setSection, sidebarOpen } = useGameStore();

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 220 : 56 }}
      className="hidden shrink-0 flex-col border-r border-border/60 bg-panel/50 md:flex"
    >
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={cn(
              "flex items-center gap-2 rounded px-2 py-2.5 text-left text-xs uppercase tracking-wider transition",
              activeSection === item.id
                ? "border border-hud-cyan/40 bg-cyan-950/40 text-hud-cyan shadow-glow"
                : "text-hud-dim hover:border hover:border-border hover:text-hud-green",
            )}
          >
            <span className="w-5 text-center text-base">{item.icon}</span>
            {sidebarOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
    </motion.aside>
  );
}
