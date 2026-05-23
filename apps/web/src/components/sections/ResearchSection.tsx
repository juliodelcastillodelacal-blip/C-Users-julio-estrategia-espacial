"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useActivePlanet, useResearch } from "@/hooks/useGameData";
import { useSound } from "@/hooks/useSound";

const TECH = [
  { type: "energy", name: "Energía" },
  { type: "laser", name: "Láser" },
  { type: "weapons", name: "Armas" },
  { type: "shielding", name: "Escudos" },
  { type: "armour", name: "Blindaje" },
  { type: "espionage", name: "Espionaje" },
  { type: "combustionDrive", name: "Motor combustión" },
];

export function ResearchSection() {
  const { planet } = useActivePlanet();
  const { data: research } = useResearch();
  const qc = useQueryClient();
  const sound = useSound();

  const queue = useMutation({
    mutationFn: (type: string) =>
      apiFetch(`/research/planets/${planet!.id}/queue`, {
        method: "POST",
        body: JSON.stringify({ type }),
      }),
    onSuccess: () => {
      sound.build();
      qc.invalidateQueries({ queryKey: ["research"] });
      qc.invalidateQueries({ queryKey: ["planets"] });
    },
  });

  if (!planet) return null;

  return (
    <div className="space-y-2">
      <h2 className="font-hud text-xs uppercase tracking-widest text-hud-cyan">Investigación</h2>
      {TECH.map((t) => {
        const level = research?.find((r) => r.type === t.type)?.level ?? 0;
        return (
          <div key={t.type} className="hud-panel flex items-center justify-between rounded p-3">
            <div>
              <div className="text-hud-green">{t.name}</div>
              <div className="text-xs text-hud-dim">Nivel {level}</div>
            </div>
            <button
              type="button"
              className="hud-btn-primary"
              disabled={queue.isPending}
              onClick={() => {
                sound.click();
                queue.mutate(t.type);
              }}
            >
              Investigar
            </button>
          </div>
        );
      })}
    </div>
  );
}
