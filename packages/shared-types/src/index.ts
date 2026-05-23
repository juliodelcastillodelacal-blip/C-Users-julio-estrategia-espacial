/** Coordenadas galácticas [galaxia:sistema:posición] */
export interface Coordinates {
  galaxy: number;
  system: number;
  position: number;
}

export type ResourceType = "metal" | "crystal" | "deuterium";

export interface Resources {
  metal: number;
  crystal: number;
  deuterium: number;
}

export type BuildingType =
  | "metalMine"
  | "crystalMine"
  | "deuteriumSynthesizer"
  | "solarPlant"
  | "fusionReactor"
  | "robotFactory"
  | "naniteFactory"
  | "shipyard"
  | "researchLab"
  | "metalStorage"
  | "crystalStorage"
  | "deuteriumTank"
  | "terraformer"
  | "lunarBase"
  | "sensorPhalanx"
  | "jumpGate";

export type ResearchType =
  | "energy"
  | "laser"
  | "ion"
  | "plasma"
  | "espionage"
  | "computer"
  | "astrophysics"
  | "weapons"
  | "shielding"
  | "armour"
  | "combustionDrive"
  | "impulseDrive"
  | "hyperspaceDrive";

export type ShipType =
  | "lightCargo"
  | "heavyCargo"
  | "colonyShip"
  | "recycler"
  | "lightFighter"
  | "heavyFighter"
  | "cruiser"
  | "battleship"
  | "battlecruiser"
  | "bomber"
  | "destroyer"
  | "deathstar"
  | "espionageProbe";

export type FleetMission =
  | "attack"
  | "transport"
  | "deploy"
  | "expedition"
  | "recycle"
  | "espionage"
  | "colonize";

export type NotificationType =
  | "attack"
  | "espionage"
  | "research"
  | "building"
  | "alliance"
  | "fleet";

export interface UserPublic {
  id: string;
  username: string;
  createdAt: string;
}

export interface PlanetSummary {
  id: string;
  name: string;
  coordinates: Coordinates;
  isMoon: boolean;
}

export interface WebSocketEvent<T = unknown> {
  type: string;
  payload: T;
  timestamp: number;
}
