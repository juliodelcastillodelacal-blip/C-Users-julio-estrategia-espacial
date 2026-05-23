import type { ShipType } from "@imperio/shared-types";

export interface ShipCombatStats {
  attack: number;
  shield: number;
  hull: number;
  rapidFire?: Partial<Record<ShipType, number>>;
}

export interface CombatFleet {
  ships: Partial<Record<ShipType, number>>;
}

export interface CombatTechBonuses {
  weapons: number;
  shielding: number;
  armour: number;
}

/** D = A × (1 + T_w × 0.1) */
export function effectiveAttack(baseAttack: number, weaponsTech: number): number {
  return baseAttack * (1 + weaponsTech * 0.1);
}

/** S = S_b × (1 + T_s × 0.1) */
export function effectiveShield(baseShield: number, shieldingTech: number): number {
  return baseShield * (1 + shieldingTech * 0.1);
}

/** H = H_b × (1 + T_a × 0.1) */
export function effectiveHull(baseHull: number, armourTech: number): number {
  return baseHull * (1 + armourTech * 0.1);
}

export interface RoundResult {
  round: number;
  attackerLosses: Partial<Record<ShipType, number>>;
  defenderLosses: Partial<Record<ShipType, number>>;
  log: string[];
}

export interface BattleResult {
  winner: "attacker" | "defender" | "draw";
  rounds: RoundResult[];
  attackerSurvivors: CombatFleet;
  defenderSurvivors: CombatFleet;
  debris?: { metal: number; crystal: number };
}

/**
 * Motor de combate por rondas (simplificado, extensible).
 * RNG controlado con semilla opcional en producción.
 */
export function simulateCombat(
  attacker: CombatFleet,
  defender: CombatFleet,
  attackerStats: Record<ShipType, ShipCombatStats>,
  defenderStats: Record<ShipType, ShipCombatStats>,
  attackerTech: CombatTechBonuses,
  defenderTech: CombatTechBonuses,
  maxRounds = 6,
  rng: () => number = Math.random,
): BattleResult {
  const rounds: RoundResult[] = [];
  let atk = { ...attacker.ships };
  let def = { ...defender.ships };

  const fleetPower = (
    ships: Partial<Record<ShipType, number>>,
    stats: Record<ShipType, ShipCombatStats>,
    tech: CombatTechBonuses,
  ) => {
    let p = 0;
    for (const [type, count] of Object.entries(ships)) {
      if (!count) continue;
      const s = stats[type as ShipType];
      if (!s) continue;
      const a = effectiveAttack(s.attack, tech.weapons);
      const sh = effectiveShield(s.shield, tech.shielding);
      const h = effectiveHull(s.hull, tech.armour);
      p += count * (a + sh + h * 0.1);
    }
    return p;
  };

  for (let r = 1; r <= maxRounds; r++) {
    const atkP = fleetPower(atk, attackerStats, attackerTech) * (0.92 + rng() * 0.16);
    const defP = fleetPower(def, defenderStats, defenderTech) * (0.92 + rng() * 0.16);

    const log: string[] = [`Ronda ${r}: atacante ${Math.round(atkP)} vs defensor ${Math.round(defP)}`];

    const atkLossRatio = defP > atkP ? 0.15 + rng() * 0.25 : 0.05 + rng() * 0.15;
    const defLossRatio = atkP > defP ? 0.15 + rng() * 0.25 : 0.05 + rng() * 0.15;

    const applyLosses = (ships: Partial<Record<ShipType, number>>, ratio: number) => {
      const next: Partial<Record<ShipType, number>> = {};
      for (const [type, count] of Object.entries(ships)) {
        if (!count) continue;
        const lost = Math.min(count, Math.ceil(count * ratio));
        next[type as ShipType] = Math.max(0, count - lost);
      }
      return next;
    };

    const atkLosses = applyLosses(atk, atkLossRatio);
    const defLosses = applyLosses(def, defLossRatio);
    atk = atkLosses;
    def = defLosses;

    rounds.push({ round: r, attackerLosses: {}, defenderLosses: {}, log });

    if (totalShips(atk) === 0 || totalShips(def) === 0) break;
  }

  const finalAtk = fleetPower(atk, attackerStats, attackerTech);
  const finalDef = fleetPower(def, defenderStats, defenderTech);
  let winner: BattleResult["winner"] = "draw";
  if (finalAtk > finalDef * 1.05) winner = "attacker";
  else if (finalDef > finalAtk * 1.05) winner = "defender";

  return {
    winner,
    rounds,
    attackerSurvivors: { ships: atk },
    defenderSurvivors: { ships: def },
  };
}

function totalShips(ships: Partial<Record<ShipType, number>>): number {
  return Object.values(ships).reduce((a, b) => a + (b || 0), 0);
}
