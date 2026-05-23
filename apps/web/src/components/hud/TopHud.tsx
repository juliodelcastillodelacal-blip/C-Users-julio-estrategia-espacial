"use client";

import { ResourceBar } from "./ResourceBar";
import { useActivePlanet } from "@/hooks/useGameData";

export function TopHud() {
  const { planet, planets } = useActivePlanet();
  const cap = 50000;

  const resources = planet?.resources
    ? [
        { id: "metal", label: "Metal", current: planet.resources.metal, max: cap, color: "#8ab89a", fillClass: "bg-gradient-to-r from-emerald-900 to-[#8ab89a]" },
        { id: "crystal", label: "Cristal", current: planet.resources.crystal, max: cap, color: "#4dd4ff", fillClass: "bg-gradient-to-r from-cyan-900 to-hud-cyan" },
        { id: "deuterium", label: "Deuterio", current: planet.resources.deuterium, max: cap, color: "#3dffa8", fillClass: "bg-gradient-to-r from-green-900 to-hud-green" },
        { id: "energy", label: "Energía", current: 100, max: 100, color: "#ffd966", fillClass: "bg-gradient-to-r from-amber-900 to-hud-gold" },
      ]
    : [
        { id: "metal", label: "Metal", current: 0, max: 1, color: "#8ab89a", fillClass: "bg-gradient-to-r from-emerald-900 to-[#8ab89a]" },
        { id: "crystal", label: "Cristal", current: 0, max: 1, color: "#4dd4ff", fillClass: "bg-gradient-to-r from-cyan-900 to-hud-cyan" },
        { id: "deuterium", label: "Deuterio", current: 0, max: 1, color: "#3dffa8", fillClass: "bg-gradient-to-r from-green-900 to-hud-green" },
        { id: "energy", label: "Energía", current: 0, max: 1, color: "#ffd966", fillClass: "bg-gradient-to-r from-amber-900 to-hud-gold" },
      ];

  const coords = planet
    ? `[${planet.galaxy}:${planet.system}:${planet.position}]`
    : "—";

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-void/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-3 py-2 md:px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="font-hud text-sm font-bold uppercase tracking-[0.2em] text-hud-cyan md:text-base">
            ◈ Imperio Galáctico
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase text-hud-dim">
            <span>{coords}</span>
            {planets && planets.length > 1 && (
              <span className="rounded border border-border px-2 py-0.5">{planets.length} planetas</span>
            )}
          </div>
        </div>
        <ResourceBar resources={resources} />
      </div>
    </header>
  );
}
