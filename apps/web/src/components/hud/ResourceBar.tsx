"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface ResourceItem {
  id: string;
  label: string;
  current: number;
  max: number;
  color: string;
  fillClass: string;
}

interface ResourceBarProps {
  resources: ResourceItem[];
}

export function ResourceBar({ resources }: ResourceBarProps) {
  return (
    <div className="flex flex-wrap items-stretch gap-2 md:gap-3">
      {resources.map((r) => {
        const pct = r.max > 0 ? Math.min(100, (r.current / r.max) * 100) : 0;
        return (
          <motion.div
            key={r.id}
            layout
            className="hud-panel min-w-[140px] flex-1 rounded px-3 py-2 md:min-w-[160px]"
          >
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-widest text-hud-dim">
              <span>{r.label}</span>
              <span style={{ color: r.color }}>{pct.toFixed(0)}%</span>
            </div>
            <div className="mb-1 font-hud text-sm font-semibold" style={{ color: r.color }}>
              {formatRes(r.current)}
            </div>
            <div className="resource-bar-track">
              <motion.div
                className={cn("resource-bar-fill", r.fillClass)}
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <div className="mt-0.5 text-right text-[9px] text-hud-dim">/ {formatRes(r.max)}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

function formatRes(n: number) {
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e4) return (n / 1e3).toFixed(1) + "K";
  return Math.floor(n).toLocaleString("es-ES");
}
