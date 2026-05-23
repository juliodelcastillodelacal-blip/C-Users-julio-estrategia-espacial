import type { ShipType } from "@imperio/shared-types";

export interface ShipDefinition {
  type: ShipType;
  name: string;
  attack: number;
  shield: number;
  hull: number;
  speed: number;
  fuelConsumption: number;
  cargo: number;
  cost: { metal: number; crystal: number; deuterium: number };
  buildSeconds: number;
  minShipyard: number;
}

export const SHIP_DEFINITIONS: Record<string, ShipDefinition> = {
  lightCargo: {
    type: "lightCargo",
    name: "Carguero ligero",
    attack: 5,
    shield: 10,
    hull: 400,
    speed: 5000,
    fuelConsumption: 10,
    cargo: 5000,
    cost: { metal: 2000, crystal: 2000, deuterium: 0 },
    buildSeconds: 20,
    minShipyard: 1,
  },
  heavyCargo: {
    type: "heavyCargo",
    name: "Carguero pesado",
    attack: 5,
    shield: 25,
    hull: 1200,
    speed: 7500,
    fuelConsumption: 50,
    cargo: 25000,
    cost: { metal: 6000, crystal: 6000, deuterium: 0 },
    buildSeconds: 60,
    minShipyard: 2,
  },
  lightFighter: {
    type: "lightFighter",
    name: "Caza ligero",
    attack: 50,
    shield: 10,
    hull: 400,
    speed: 12500,
    fuelConsumption: 20,
    cargo: 50,
    cost: { metal: 3000, crystal: 1000, deuterium: 0 },
    buildSeconds: 30,
    minShipyard: 1,
  },
  heavyFighter: {
    type: "heavyFighter",
    name: "Caza pesado",
    attack: 150,
    shield: 25,
    hull: 1000,
    speed: 10000,
    fuelConsumption: 75,
    cargo: 100,
    cost: { metal: 6000, crystal: 4000, deuterium: 0 },
    buildSeconds: 60,
    minShipyard: 3,
  },
  espionageProbe: {
    type: "espionageProbe",
    name: "Sonda de espionaje",
    attack: 0,
    shield: 0,
    hull: 1000,
    speed: 100000000,
    fuelConsumption: 1,
    cargo: 0,
    cost: { metal: 0, crystal: 1000, deuterium: 0 },
    buildSeconds: 15,
    minShipyard: 3,
  },
};

export function getShipDef(type: string): ShipDefinition | undefined {
  return SHIP_DEFINITIONS[type];
}
