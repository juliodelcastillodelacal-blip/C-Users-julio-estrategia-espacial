"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useActivePlanet, useFleets } from "@/hooks/useGameData";
import { useSound } from "@/hooks/useSound";

export function FleetsSection() {
  const { planet } = useActivePlanet();
  const { data: fleets } = useFleets();
  const qc = useQueryClient();
  const sound = useSound();
  const [g, setG] = useState(1);
  const [s, setS] = useState(1);
  const [p, setP] = useState(1);
  const [fighters, setFighters] = useState(0);

  const send = useMutation({
    mutationFn: () =>
      apiFetch(`/fleets/planets/${planet!.id}/send`, {
        method: "POST",
        body: JSON.stringify({
          mission: "attack",
          destGalaxy: g,
          destSystem: s,
          destPosition: p,
          ships: { lightFighter: fighters },
        }),
      }),
    onSuccess: () => {
      sound.fleet();
      qc.invalidateQueries({ queryKey: ["fleets", "planets"] });
    },
  });

  if (!planet) return null;

  return (
    <div className="space-y-4">
      <h2 className="font-hud text-xs uppercase tracking-widest text-hud-cyan">Flotas</h2>

      <div className="hud-panel rounded p-4 space-y-3">
        <p className="text-xs text-hud-dim">Enviar ataque desde {planet.name}</p>
        <div className="flex gap-2">
          <input type="number" value={g} onChange={(e) => setG(+e.target.value)} className="w-16 border border-border bg-void px-2 py-1 text-sm" placeholder="G" />
          <input type="number" value={s} onChange={(e) => setS(+e.target.value)} className="w-16 border border-border bg-void px-2 py-1 text-sm" placeholder="S" />
          <input type="number" value={p} onChange={(e) => setP(+e.target.value)} className="w-16 border border-border bg-void px-2 py-1 text-sm" placeholder="P" />
        </div>
        <label className="text-xs text-hud-dim">
          Cazas ligeros
          <input type="number" min={0} value={fighters} onChange={(e) => setFighters(+e.target.value)} className="ml-2 w-20 border border-border bg-void px-2 py-1" />
        </label>
        <button type="button" className="btn-attack hud-btn-danger" disabled={send.isPending || fighters < 1} onClick={() => send.mutate()}>
          Lanzar ataque
        </button>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs uppercase text-hud-dim">En vuelo</h3>
        {(fleets as { mission: string; arrivalAt: string; destGalaxy: number; destSystem: number; destPosition: number }[])?.map((f, i) => (
          <div key={i} className="hud-panel rounded p-2 text-xs">
            {f.mission} → [{f.destGalaxy}:{f.destSystem}:{f.destPosition}] · {new Date(f.arrivalAt).toLocaleString()}
          </div>
        )) ?? <p className="text-hud-dim text-xs">Sin flotas activas</p>}
      </div>
    </div>
  );
}
