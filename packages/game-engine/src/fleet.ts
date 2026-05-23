/** Tiempo viaje: t = d/v × f */
export function travelTimeSeconds(
  distance: number,
  slowestShipSpeed: number,
  universeFactor = 1,
): number {
  if (slowestShipSpeed <= 0) return Infinity;
  return Math.ceil((distance / slowestShipSpeed) * universeFactor);
}

/** Consumo combustible: F = c × d × (s/100)² simplificado */
export function fuelConsumption(
  baseConsumption: number,
  distance: number,
  fleetSize: number,
): number {
  const sizeFactor = Math.pow(fleetSize / 100, 2);
  return Math.ceil(baseConsumption * distance * Math.max(0.01, sizeFactor));
}

/** Distancia entre sistemas (simplificado OGame) */
export function systemDistance(
  g1: number,
  s1: number,
  g2: number,
  s2: number,
): number {
  if (g1 === g2) return Math.abs(s1 - s2) * 5 + 1000;
  return Math.abs(g1 - g2) * 20000 + Math.abs(s1 - s2) * 5 + 2700;
}
