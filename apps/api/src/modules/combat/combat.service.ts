import { Injectable } from "@nestjs/common";
import { SHIP_DEFINITIONS, simulateCombat } from "@imperio/game-engine";
import type { ShipType } from "@imperio/shared-types";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class CombatService {
  constructor(private readonly prisma: PrismaService) {}

  async resolveAttack(fleet: {
    id: string;
    ownerId: string;
    destGalaxy: number;
    destSystem: number;
    destPosition: number;
    ships: { type: string; amount: number }[];
    originPlanetId: string;
  }) {
    const defenderPlanet = await this.prisma.planet.findFirst({
      where: {
        galaxy: fleet.destGalaxy,
        system: fleet.destSystem,
        position: fleet.destPosition,
        isMoon: false,
      },
      include: { ships: true, defenses: true, user: true },
    });

    const coords = `[${fleet.destGalaxy}:${fleet.destSystem}:${fleet.destPosition}]`;
    const attackerShips: Partial<Record<ShipType, number>> = {};
    for (const s of fleet.ships) attackerShips[s.type as ShipType] = s.amount;

    if (!defenderPlanet || defenderPlanet.userId === fleet.ownerId) {
      await this.prisma.fleet.update({
        where: { id: fleet.id },
        data: { status: "completed" },
      });
      await this.prisma.fleet.delete({ where: { id: fleet.id } });
      return;
    }

    const defenderShips: Partial<Record<ShipType, number>> = {};
    for (const s of defenderPlanet.ships) {
      defenderShips[s.type as ShipType] = s.amount;
    }

    const [atkTech, defTech] = await Promise.all([
      this.getTechBonuses(fleet.ownerId),
      this.getTechBonuses(defenderPlanet.userId),
    ]);

    const stats = this.buildStatsMap();
    const result = simulateCombat(
      { ships: attackerShips },
      { ships: defenderShips },
      stats,
      stats,
      atkTech,
      defTech,
      6,
    );

    await this.applySurvivors(fleet.originPlanetId, fleet.id, result.attackerSurvivors.ships);
    await this.applyDefenderSurvivors(defenderPlanet.id, result.defenderSurvivors.ships);

    if (result.winner === "attacker") {
      const lootRatio = 0.3;
      const res = await this.prisma.planetResources.findUnique({
        where: { planetId: defenderPlanet.id },
      });
      if (res) {
        const loot = {
          metal: Math.floor(res.metal * lootRatio),
          crystal: Math.floor(res.crystal * lootRatio),
          deuterium: Math.floor(res.deuterium * lootRatio),
        };
        await this.prisma.$transaction([
          this.prisma.planetResources.update({
            where: { planetId: defenderPlanet.id },
            data: {
              metal: res.metal - loot.metal,
              crystal: res.crystal - loot.crystal,
              deuterium: res.deuterium - loot.deuterium,
            },
          }),
          this.prisma.planetResources.update({
            where: { planetId: fleet.originPlanetId },
            data: {
              metal: { increment: loot.metal },
              crystal: { increment: loot.crystal },
              deuterium: { increment: loot.deuterium },
            },
          }),
        ]);
      }
    }

    await this.prisma.combatReport.create({
      data: {
        fleetId: fleet.id,
        attackerId: fleet.ownerId,
        defenderId: defenderPlanet.userId,
        coords,
        winner: result.winner,
        reportJson: result as object,
      },
    });

    await this.prisma.notification.createMany({
      data: [
        {
          userId: fleet.ownerId,
          type: "attack",
          title: result.winner === "attacker" ? "Victoria en combate" : "Derrota en combate",
          body: coords,
          payload: { fleetId: fleet.id },
        },
        {
          userId: defenderPlanet.userId,
          type: "attack",
          title: "¡Tu planeta ha sido atacado!",
          body: coords,
          payload: { fleetId: fleet.id },
        },
      ],
    });

    await this.prisma.fleet.delete({ where: { id: fleet.id } });
    return result;
  }

  private buildStatsMap() {
    const map: Record<ShipType, { attack: number; shield: number; hull: number }> = {} as never;
    for (const [key, def] of Object.entries(SHIP_DEFINITIONS)) {
      map[key as ShipType] = {
        attack: def.attack,
        shield: def.shield,
        hull: def.hull,
      };
    }
    return map;
  }

  private async getTechBonuses(userId: string) {
    const rows = await this.prisma.research.findMany({ where: { userId } });
    const l = (t: string) => rows.find((r) => r.type === t)?.level ?? 0;
    return {
      weapons: l("weapons"),
      shielding: l("shielding"),
      armour: l("armour"),
    };
  }

  private async applySurvivors(
    planetId: string,
    fleetId: string,
    ships: Partial<Record<ShipType, number>>,
  ) {
    for (const [type, amount] of Object.entries(ships)) {
      if (!amount) continue;
      await this.prisma.planetShip.upsert({
        where: { planetId_type: { planetId, type } },
        create: { planetId, type, amount },
        update: { amount: { increment: amount } },
      });
    }
  }

  private async applyDefenderSurvivors(
    planetId: string,
    ships: Partial<Record<ShipType, number>>,
  ) {
    await this.prisma.planetShip.deleteMany({ where: { planetId } });
    for (const [type, amount] of Object.entries(ships)) {
      if (!amount) continue;
      await this.prisma.planetShip.create({
        data: { planetId, type, amount },
      });
    }
  }
}
