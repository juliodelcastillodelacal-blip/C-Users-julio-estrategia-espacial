"use client";

import { useEffect, useRef, useState } from "react";

interface GalaxySlot {
  position: number;
  planet?: { id: string; name: string; player: string; isOwn?: boolean } | null;
}

interface GalaxyCanvasProps {
  galaxy?: number;
  system?: number;
  slots?: GalaxySlot[];
  onSelectPosition?: (position: number) => void;
}

/**
 * Vista galaxia PixiJS: zoom, arrastre, órbitas, minimapa, selección.
 */
export function GalaxyCanvas({
  galaxy = 1,
  system = 245,
  slots = [],
  onSelectPosition,
}: GalaxyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const stateRef = useRef({ scale: 1, dragging: false, lastX: 0, lastY: 0, offsetX: 0, offsetY: 0 });

  useEffect(() => {
    let destroyed = false;
    let app: import("pixi.js").Application | null = null;
    const state = stateRef.current;

    async function init() {
      if (!containerRef.current || destroyed) return;
      const { Application, Container, Graphics, Text } = await import("pixi.js");

      app = new Application();
      await app.init({
        background: "#030508",
        resizeTo: containerRef.current,
        antialias: true,
      });
      if (destroyed) {
        app.destroy(true);
        return;
      }

      containerRef.current.appendChild(app.canvas);
      const world = new Container();
      app.stage.addChild(world);

      const cx = 0;
      const cy = 0;
      const g = new Graphics();

      g.circle(cx, cy, 22);
      g.fill({ color: 0xffee88, alpha: 0.95 });
      g.circle(cx, cy, 50);
      g.fill({ color: 0xffaa44, alpha: 0.12 });

      const positions = slots.length > 0 ? slots : Array.from({ length: 15 }, (_, i) => ({ position: i + 1 }));

      positions.forEach((slot, i) => {
        const orbit = 55 + (slot.position ?? i + 1) * 28;
        g.circle(cx, cy, orbit);
        g.stroke({ color: 0x1a4a5a, width: 1, alpha: 0.5 });

        const angle = ((slot.position ?? i + 1) / 16) * Math.PI * 2;
        const px = cx + Math.cos(angle) * orbit;
        const py = cy + Math.sin(angle) * orbit;
        const hasPlanet = slot.planet;
        const color = slot.planet?.isOwn ? 0x3dffa8 : hasPlanet ? 0x4dd4ff : 0x333344;

        g.circle(px, py, hasPlanet ? 8 : 4);
        g.fill({ color, alpha: hasPlanet ? 1 : 0.4 });
      });

      world.addChild(g);

      const label = new Text({
        text: `[${galaxy}:${system}]`,
        style: { fill: 0x4dd4ff, fontSize: 12, fontFamily: "monospace" },
      });
      label.position.set(-app.renderer.width / 2 + 12, -app.renderer.height / 2 + 12);
      app.stage.addChild(label);

      const redrawMinimap = () => {
        const mini = minimapRef.current;
        if (!mini) return;
        const ctx = mini.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#030508";
        ctx.fillRect(0, 0, mini.width, mini.height);
        ctx.strokeStyle = "#1a4a5a";
        ctx.beginPath();
        ctx.arc(60, 45, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ffee88";
        ctx.beginPath();
        ctx.arc(60, 45, 4, 0, Math.PI * 2);
        ctx.fill();
        positions.forEach((slot, i) => {
          if (!slot.planet) return;
          const a = ((slot.position ?? i) / 16) * Math.PI * 2;
          const x = 60 + Math.cos(a) * 35;
          const y = 45 + Math.sin(a) * 35;
          ctx.fillStyle = slot.planet.isOwn ? "#3dffa8" : "#4dd4ff";
          ctx.fillRect(x - 2, y - 2, 4, 4);
        });
      };
      redrawMinimap();

      const canvas = app.canvas;
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        state.scale = Math.max(0.4, Math.min(2.5, state.scale - e.deltaY * 0.001));
        world.scale.set(state.scale);
        redrawMinimap();
      };
      const onDown = (e: PointerEvent) => {
        state.dragging = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
      };
      const onMove = (e: PointerEvent) => {
        if (!state.dragging) return;
        state.offsetX += e.clientX - state.lastX;
        state.offsetY += e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        world.position.set(
          app!.renderer.width / 2 + state.offsetX,
          app!.renderer.height / 2 + state.offsetY,
        );
      };
      const onUp = () => { state.dragging = false; };
      const onClick = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const lx = (e.clientX - rect.left - app!.renderer.width / 2 - state.offsetX) / state.scale;
        const ly = (e.clientY - rect.top - app!.renderer.height / 2 - state.offsetY) / state.scale;
        let best = 1;
        let bestD = Infinity;
        positions.forEach((slot, i) => {
          const orbit = 55 + (slot.position ?? i + 1) * 28;
          const angle = ((slot.position ?? i + 1) / 16) * Math.PI * 2;
          const px = Math.cos(angle) * orbit;
          const py = Math.sin(angle) * orbit;
          const d = Math.hypot(lx - px, ly - py);
          if (d < bestD) {
            bestD = d;
            best = slot.position ?? i + 1;
          }
        });
        if (bestD < 20) {
          setSelected(best);
          onSelectPosition?.(best);
        }
      };

      canvas.addEventListener("wheel", onWheel, { passive: false });
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("click", onClick);

      world.position.set(app.renderer.width / 2, app.renderer.height / 2);

      return () => {
        canvas.removeEventListener("wheel", onWheel);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("click", onClick);
      };
    }

    const cleanupPointer = await init();

    return () => {
      destroyed = true;
      cleanupPointer?.();
      app?.destroy(true, { children: true });
    };
  }, [galaxy, system, slots, onSelectPosition]);

  return (
    <div className="relative">
      <div ref={containerRef} className="hud-panel h-[min(55vh,440px)] w-full overflow-hidden rounded-lg" />
      <canvas
        ref={minimapRef}
        width={120}
        height={90}
        className="absolute bottom-3 right-3 rounded border border-border bg-void/90"
        aria-label="Minimapa"
      />
      {selected && (
        <div className="absolute left-3 top-3 hud-panel rounded px-3 py-2 text-xs text-hud-cyan">
          Posición {selected} seleccionada
        </div>
      )}
      <p className="mt-1 text-[10px] text-hud-dim">Rueda: zoom · Arrastrar: mover · Clic: seleccionar planeta</p>
    </div>
  );
}
