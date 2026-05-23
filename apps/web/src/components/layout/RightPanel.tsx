"use client";

import type { PlanetData } from "@/lib/api";

interface RightPanelProps {
  planet?: PlanetData;
}

export function RightPanel({ planet }: RightPanelProps) {
  const buildQueues = planet?.buildQueues ?? [];
  const shipQueues = planet?.shipQueues ?? [];

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-l border-border/60 bg-panel/40 xl:flex">
      <div className="border-b border-border/60 px-3 py-2 font-hud text-[10px] uppercase tracking-widest text-hud-cyan">
        Colas activas
      </div>
      <ul className="flex-1 space-y-2 overflow-y-auto p-2">
        {buildQueues.map((q) => (
          <li key={q.id} className="hud-panel rounded p-2 text-xs">
            <div className="text-hud-dim uppercase">Construcción</div>
            <div className="text-hud-green">{q.buildingType} → Nv.{q.targetLevel}</div>
            <div className="text-hud-cyan">{new Date(q.completesAt).toLocaleTimeString()}</div>
          </li>
        ))}
        {shipQueues.map((q) => (
          <li key={q.id} className="hud-panel rounded p-2 text-xs">
            <div className="text-hud-dim uppercase">Hangar</div>
            <div className="text-hud-green">{q.quantity}× {q.shipType}</div>
            <div className="text-hud-cyan">{new Date(q.completesAt).toLocaleTimeString()}</div>
          </li>
        ))}
        {buildQueues.length === 0 && shipQueues.length === 0 && (
          <li className="text-xs text-hud-dim p-2">Sin colas activas</li>
        )}
      </ul>
    </aside>
  );
}
