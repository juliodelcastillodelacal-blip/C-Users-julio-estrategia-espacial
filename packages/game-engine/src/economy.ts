import type { Resources } from "@imperio/shared-types";

/** Producción por minuto según documento maestro: P = base × n × 1.1^n */
export function mineProduction(base: number, level: number): number {
  if (level <= 0) return 0;
  return Math.floor(base * level * Math.pow(1.1, level));
}

export const PRODUCTION_BASE = {
  metal: 30,
  crystal: 20,
  deuterium: 10,
} as const;

export function metalMineProduction(level: number): number {
  return mineProduction(PRODUCTION_BASE.metal, level);
}

export function crystalMineProduction(level: number): number {
  return mineProduction(PRODUCTION_BASE.crystal, level);
}

export function deuteriumProduction(level: number): number {
  return mineProduction(PRODUCTION_BASE.deuterium, level);
}

/** Coste escalado: C_n = C_b × r^n */
export function scaledCost(
  base: Resources,
  level: number,
  ratio = 1.5,
): Resources {
  const factor = Math.pow(ratio, level);
  return {
    metal: Math.floor(base.metal * factor),
    crystal: Math.floor(base.crystal * factor),
    deuterium: Math.floor(base.deuterium * factor),
  };
}

/** Tiempo construcción en segundos (simplificado) */
export function buildDurationSeconds(
  baseSeconds: number,
  level: number,
  robotLevel: number,
  naniteLevel: number,
): number {
  const levelFactor = Math.pow(1.2, level);
  const factoryBonus = 1 / (1 + robotLevel * 0.1 + naniteLevel * 0.2);
  return Math.max(5, Math.floor(baseSeconds * levelFactor * factoryBonus));
}

/** Energía solar por nivel */
export function solarEnergy(level: number): number {
  return level * 25;
}

/** Consumo energía minas */
export function mineEnergyConsumption(level: number, perLevel: number): number {
  return level * perLevel;
}

export function energyEfficiency(production: number, consumption: number): number {
  if (consumption <= 0) return 1;
  return Math.min(1, production / consumption);
}
