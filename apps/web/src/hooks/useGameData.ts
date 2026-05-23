"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch, type PlanetData } from "@/lib/api";
import { useGameStore } from "@/store/game-store";

export function usePlanets() {
  return useQuery({
    queryKey: ["planets"],
    queryFn: () => apiFetch<PlanetData[]>("/empire/planets"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("accessToken"),
  });
}

export function useActivePlanet() {
  const { data: planets } = usePlanets();
  const activeId = useGameStore((s) => s.activePlanetId);

  const planet = planets?.find((p) => p.id === activeId) ?? planets?.[0];
  return { planet, planets };
}

export function useResearch() {
  return useQuery({
    queryKey: ["research"],
    queryFn: () => apiFetch<{ type: string; level: number }[]>("/research"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("accessToken"),
  });
}

export function useFleets() {
  return useQuery({
    queryKey: ["fleets"],
    queryFn: () => apiFetch<unknown[]>("/fleets"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("accessToken"),
  });
}

export function useGalaxySystem(galaxy: number, system: number) {
  return useQuery({
    queryKey: ["galaxy", galaxy, system],
    queryFn: () => apiFetch(`/galaxy/${galaxy}/${system}`),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("accessToken"),
  });
}

export function useUniverseEvents() {
  return useQuery({
    queryKey: ["universe-events"],
    queryFn: () => apiFetch<unknown[]>("/universe/events"),
  });
}
