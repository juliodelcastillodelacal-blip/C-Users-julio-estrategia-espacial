"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { GalaxyCanvas } from "@/components/galaxy/GalaxyCanvas";
import { RightPanel } from "@/components/layout/RightPanel";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHud } from "@/components/hud/TopHud";
import { PlanetView } from "@/components/overview/PlanetView";
import { FacilitiesSection } from "@/components/sections/FacilitiesSection";
import { ShipyardSection } from "@/components/sections/ShipyardSection";
import { ResearchSection } from "@/components/sections/ResearchSection";
import { FleetsSection } from "@/components/sections/FleetsSection";
import { AllianceSection } from "@/components/sections/AllianceSection";
import { useGameStore } from "@/store/game-store";
import { useActivePlanet, useGalaxySystem, useUniverseEvents } from "@/hooks/useGameData";
import { useGameSocket } from "@/hooks/useGameSocket";

export default function HomePage() {
  const section = useGameStore((s) => s.activeSection);
  const setActivePlanet = useGameStore((s) => s.setActivePlanet);
  const { planet, planets } = useActivePlanet();
  const g = planet?.galaxy ?? 1;
  const sys = planet?.system ?? 245;
  const { data: galaxyData } = useGalaxySystem(g, sys);
  const { data: events } = useUniverseEvents();
  useGameSocket();

  useEffect(() => {
    if (planets?.[0] && !useGameStore.getState().activePlanetId) {
      setActivePlanet(planets[0].id);
    }
  }, [planets, setActivePlanet]);

  const hasToken = typeof window !== "undefined" && !!localStorage.getItem("accessToken");

  return (
    <div className="flex min-h-screen flex-col bg-void bg-grid-hud bg-grid-hud">
      <TopHud />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex flex-1 flex-col overflow-y-auto p-3 md:p-4">
          {!hasToken && (
            <div className="hud-panel mb-4 rounded-lg p-4 text-center text-sm">
              <p className="text-hud-dim mb-2">Conecta con el servidor MMO para jugar en tiempo real.</p>
              <Link href="/login" className="hud-btn-primary inline-block">Iniciar sesión</Link>
              <span className="mx-2 text-hud-dim">·</span>
              <Link href="/register" className="text-hud-cyan underline text-xs">Registro</Link>
            </div>
          )}

          {section === "overview" && <OverviewSection planet={planet} events={events} />}
          {section === "facilities" && <FacilitiesSection />}
          {section === "shipyard" && <ShipyardSection />}
          {section === "research" && <ResearchSection />}
          {section === "fleets" && <FleetsSection />}
          {section === "galaxy" && (
            <GalaxySection
              galaxy={g}
              system={sys}
              slots={(galaxyData as { slots?: unknown[] })?.slots as never}
            />
          )}
          {section === "alliance" && <AllianceSection />}
          {!["overview", "facilities", "shipyard", "research", "fleets", "galaxy", "alliance"].includes(section) && (
            <PlaceholderSection name={section} />
          )}
        </main>

        <RightPanel planet={planet} />
      </div>

      <MobileNav />
    </div>
  );
}

function OverviewSection({
  planet,
  events,
}: {
  planet?: { name: string; galaxy: number; system: number; position: number };
  events?: unknown[];
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto grid w-full max-w-5xl gap-4 lg:grid-cols-2">
      <div className="hud-panel flex flex-col items-center justify-center rounded-lg p-6">
        <PlanetView />
        <p className="mt-4 font-hud text-xs uppercase tracking-widest text-hud-cyan">
          {planet?.name ?? "Colonia"} — [{planet?.galaxy ?? 1}:{planet?.system ?? 0}:{planet?.position ?? 0}]
        </p>
      </div>
      <div className="space-y-3">
        {(events as { type: string; galaxy: number; system: number }[])?.slice(0, 3).map((ev, i) => (
          <div key={i} className="hud-panel rounded p-3 text-xs">
            <span className="text-hud-alert uppercase">{ev.type}</span>
            <span className="text-hud-dim"> · [{ev.galaxy}:{ev.system}]</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function GalaxySection({
  galaxy,
  system,
  slots,
}: {
  galaxy: number;
  system: number;
  slots?: { position: number; planet?: { id: string; name: string; player: string; isOwn?: boolean } | null }[];
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      <h2 className="font-hud text-xs uppercase tracking-[0.2em] text-hud-cyan">
        Galaxia {galaxy} — Sistema {system}
      </h2>
      <GalaxyCanvas galaxy={galaxy} system={system} slots={slots} />
    </motion.div>
  );
}

function PlaceholderSection({ name }: { name: string }) {
  return (
    <div className="hud-panel flex flex-1 items-center justify-center rounded-lg p-12">
      <p className="text-center text-sm uppercase tracking-widest text-hud-dim">
        Módulo <span className="text-hud-cyan">{name}</span>
      </p>
    </div>
  );
}

function MobileNav() {
  const tabs = [
    { id: "overview" as const, label: "Base" },
    { id: "facilities" as const, label: "Edificios" },
    { id: "galaxy" as const, label: "Galaxia" },
    { id: "fleets" as const, label: "Flotas" },
    { id: "alliance" as const, label: "Alianza" },
  ];
  return (
    <nav className="flex border-t border-border/60 bg-panel/90 md:hidden">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => useGameStore.getState().setSection(tab.id)}
          className="flex-1 py-3 text-center text-[9px] uppercase tracking-wider text-hud-dim active:text-hud-cyan"
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
