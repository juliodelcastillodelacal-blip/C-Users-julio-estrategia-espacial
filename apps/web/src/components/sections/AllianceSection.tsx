"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function AllianceSection() {
  const [tag, setTag] = useState("");
  const [name, setName] = useState("");
  const qc = useQueryClient();

  const { data: alliance } = useQuery({
    queryKey: ["alliance"],
    queryFn: () => apiFetch<{ tag: string; name: string; members: unknown[]; messages: { content: string; createdAt: string }[] } | null>("/alliances/mine"),
    enabled: !!localStorage.getItem("accessToken"),
  });

  const create = useMutation({
    mutationFn: () => apiFetch("/alliances", { method: "POST", body: JSON.stringify({ tag, name }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alliance"] }),
  });

  if (alliance) {
    return (
      <div className="space-y-3">
        <h2 className="font-hud text-xs uppercase tracking-widest text-hud-cyan">
          [{alliance.tag}] {alliance.name}
        </h2>
        <p className="text-xs text-hud-dim">{alliance.members?.length ?? 0} miembros</p>
        <div className="hud-panel max-h-48 overflow-y-auto rounded p-3 text-xs space-y-2">
          {alliance.messages?.map((m, i) => (
            <p key={i} className="text-hud-green">{m.content}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="hud-panel rounded p-4 space-y-3 max-w-md">
      <h2 className="font-hud text-xs uppercase text-hud-cyan">Crear alianza</h2>
      <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="TAG" maxLength={8} className="w-full border border-border bg-void px-2 py-1 text-sm" />
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className="w-full border border-border bg-void px-2 py-1 text-sm" />
      <button type="button" className="hud-btn-primary" onClick={() => create.mutate()}>Fundar</button>
    </div>
  );
}
