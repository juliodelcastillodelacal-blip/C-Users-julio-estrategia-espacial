"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useActivePlanet } from "@/hooks/useGameData";
import { useSound } from "@/hooks/useSound";

const SHIPS = [
  { type: "lightCargo", name: "Carguero ligero" },
  { type: "heavyCargo", name: "Carguero pesado" },
  { type: "lightFighter", name: "Caza ligero" },
  { type: "heavyFighter", name: "Caza pesado" },
  { type: "espionageProbe", name: "Sonda espionaje" },
];

export function ShipyardSection() {
  const { planet } = useActivePlanet();
  const qc = useQueryClient();
  const sound = useSound();

  const build = useMutation({
    mutationFn: ({ type, quantity }: { type: string; quantity: number }) =>
      apiFetch(`/planets/${planet!.id}/shipyard/build`, {
        method: "POST",
        body: JSON.stringify({ type, quantity }),
      }),
    onSuccess: () => {
      sound.build();
      qc.invalidateQueries({ queryKey: ["planets"] });
    },
  });

  if (!planet) return null;

  return (
    <div className="space-y-2">
      <h2 className="font-hud text-xs uppercase tracking-widest text-hud-cyan">Hangar</h2>
      {SHIPS.map((s) => {
        const owned = planet.ships?.find((x) => x.type === s.type)?.amount ?? 0;
        return (
          <div key={s.type} className="hud-panel flex items-center justify-between rounded p-3">
            <div>
              <div className="text-hud-green">{s.name}</div>
              <div className="text-xs text-hud-dim">En órbita: {owned}</div>
            </div>
            <button
              type="button"
              className="hud-btn-primary"
              disabled={build.isPending}
              onClick={() => {
                sound.click();
                build.mutate({ type: s.type, quantity: 1 });
              }}
            >
              Construir
            </button>
          </div>
        );
      })}
    </div>
  );
}
