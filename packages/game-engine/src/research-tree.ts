import type { ResearchType } from "@imperio/shared-types";

export interface ResearchDefinition {
  type: ResearchType;
  name: string;
  baseCost: { metal: number; crystal: number; deuterium: number };
  baseSeconds: number;
  prerequisites: Partial<Record<ResearchType, number>>;
  /** Edificio mínimo en planeta de investigación */
  minLab: number;
}

export const RESEARCH_DEFINITIONS: Record<string, ResearchDefinition> = {
  energy: {
    type: "energy",
    name: "Tecnología de energía",
    baseCost: { metal: 0, crystal: 800, deuterium: 400 },
    baseSeconds: 120,
    prerequisites: {},
    minLab: 1,
  },
  laser: {
    type: "laser",
    name: "Tecnología láser",
    baseCost: { metal: 200, crystal: 100, deuterium: 0 },
    baseSeconds: 180,
    prerequisites: { energy: 2 },
    minLab: 1,
  },
  weapons: {
    type: "weapons",
    name: "Tecnología de armas",
    baseCost: { metal: 800, crystal: 200, deuterium: 0 },
    baseSeconds: 240,
    prerequisites: { laser: 4 },
    minLab: 4,
  },
  shielding: {
    type: "shielding",
    name: "Tecnología de escudo",
    baseCost: { metal: 200, crystal: 600, deuterium: 0 },
    baseSeconds: 240,
    prerequisites: { energy: 6 },
    minLab: 6,
  },
  armour: {
    type: "armour",
    name: "Tecnología de blindaje",
    baseCost: { metal: 1000, crystal: 0, deuterium: 0 },
    baseSeconds: 300,
    prerequisites: { shielding: 2 },
    minLab: 2,
  },
  espionage: {
    type: "espionage",
    name: "Tecnología de espionaje",
    baseCost: { metal: 200, crystal: 1000, deuterium: 200 },
    baseSeconds: 360,
    prerequisites: {},
    minLab: 3,
  },
  computer: {
    type: "computer",
    name: "Tecnología de computación",
    baseCost: { metal: 0, crystal: 400, deuterium: 600 },
    baseSeconds: 180,
    prerequisites: { espionage: 4 },
    minLab: 4,
  },
  combustionDrive: {
    type: "combustionDrive",
    name: "Motor de combustión",
    baseCost: { metal: 400, crystal: 0, deuterium: 600 },
    baseSeconds: 240,
    prerequisites: { energy: 1 },
    minLab: 1,
  },
  hyperspaceDrive: {
    type: "hyperspaceDrive",
    name: "Motor de hiperespacio",
    baseCost: { metal: 10000, crystal: 20000, deuterium: 6000 },
    baseSeconds: 1200,
    prerequisites: { combustionDrive: 3, shielding: 5 },
    minLab: 8,
  },
};

export function getResearchDef(type: string): ResearchDefinition | undefined {
  return RESEARCH_DEFINITIONS[type];
}

export function meetsPrerequisites(
  type: string,
  levels: Record<string, number>,
): boolean {
  const def = getResearchDef(type);
  if (!def) return false;
  for (const [req, lvl] of Object.entries(def.prerequisites)) {
    if ((levels[req] ?? 0) < lvl) return false;
  }
  return true;
}
