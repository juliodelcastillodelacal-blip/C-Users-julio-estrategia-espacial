"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useActivePlanet } from "@/hooks/useGameData";
import { useSound } from "@/hooks/useSound";

const BUILDINGS = [
  { type: "metalMine", name: "Mina de metal" },
  { type: "crystalMine", name: "Mina de cristal" },
  { type: "deuteriumSynthesizer", name: "Sintetizador de deuterio" },
  { type: "solarPlant", name: "Planta solar" },
  { type: "fusionReactor", name: "Reactor de fusión" },
  { type: "shipyard", name: "Astillero" },
  { type: "researchLab", name: "Laboratorio" },
  { type: "robotFactory", name: "Fábrica de robots" },
  { type: "metalStorage", name: "Almacén de metal" },
];

export function FacilitiesSection() {
  const { planet } = useActivePlanet();
  const qc = useQueryClient();
  const sound = useSound();

  const upgrade = useMutation({
    mutationFn: (type: string) =>
      apiFetch(`/planets/${planet!.id}/buildings/upgrade`, {
        method: "POST",
        body: JSON.stringify({ type }),
      }),
    onSuccess: () => {
      sound.build();
      qc.invalidateQueries({ queryKey: ["planets"] });
    },
  });

  if (!planet) return <p className="text-hud-dim text-sm">Inicia sesión y selecciona un planeta.</p>;

  return (
    <div className="space-y-2">
      <h2 className="font-hud text-xs uppercase tracking-widest text-hud-cyan">Instalaciones</h2>
      {BUILDINGS.map((b) => {
        const level = planet.buildings?.find((x) => x.type === b.type)?.level ?? 0;
        const queue = planet.buildQueues?.find((q) => q.buildingType === b.type);
        return (
          <div key={b.type} className="hud-panel flex items-center justify-between rounded p-3">
            <div>
              <div className="text-hud-green">{b.name}</div>
              <div className="text-xs text-hud-dim">Nivel {level}</div>
              {queue && (
                <div className="text-xs text-hud-cyan">
                  → Nv.{queue.targetLevel} · {new Date(queue.completesAt).toLocaleTimeString()}
                </div>
              )}
            </div>
            <button
              type="button"
              className="hud-btn-primary"
              disabled={!!queue || upgrade.isPending}
              onClick={() => {
                sound.click();
                upgrade.mutate(b.type);
              }}
            >
              Mejorar
            </button>
          </div>
        );
      })}
    </div>
  );
}
