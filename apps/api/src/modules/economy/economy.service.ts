import { Injectable } from "@nestjs/common";
import {
  crystalMineProduction,
  deuteriumProduction,
  energyEfficiency,
  metalMineProduction,
  solarEnergy,
} from "@imperio/game-engine";
import { PrismaService } from "../../prisma/prisma.service";
import { GameGateway } from "../game/game.gateway";

@Injectable()
export class EconomyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gameGateway: GameGateway,
  ) {}

  /** Tick de producción para todos los planetas (BullMQ cada minuto) */
  async tickAllPlanets() {
    const planets = await this.prisma.planet.findMany({
      select: { id: true, userId: true },
    });
    for (const p of planets) {
      await this.tickPlanet(p.id);
      const resources = await this.prisma.planetResources.findUnique({
        where: { planetId: p.id },
      });
      if (resources) {
        this.gameGateway.pushResources(p.userId, p.id, resources);
      }
    }
  }

  async tickPlanet(planetId: string) {
    const planet = await this.prisma.planet.findUnique({
      where: { id: planetId },
      include: { resources: true, buildings: true },
    });
    if (!planet?.resources) return;

    const level = (type: string) =>
      planet.buildings.find((b) => b.type === type)?.level ?? 0;

    const solar = solarEnergy(level("solarPlant"));
    const fusion = level("fusionReactor") * 50;
    const energyProd = solar + fusion;
    const energyUse =
      level("metalMine") * 10 +
      level("crystalMine") * 10 +
      level("deuteriumSynthesizer") * 20;
    const eff = energyEfficiency(energyProd, energyUse);

    const minutes = Math.max(
      1,
      Math.floor((Date.now() - planet.resources.lastTickAt.getTime()) / 60000),
    );

    const metalGain = metalMineProduction(level("metalMine")) * eff * minutes;
    const crystalGain = crystalMineProduction(level("crystalMine")) * eff * minutes;
    const deutGain = deuteriumProduction(level("deuteriumSynthesizer")) * eff * minutes;

    const storageCap = 5000 + level("metalStorage") * 10000;

    await this.prisma.planetResources.update({
      where: { planetId },
      data: {
        metal: Math.min(storageCap, planet.resources.metal + metalGain),
        crystal: Math.min(storageCap, planet.resources.crystal + crystalGain),
        deuterium: Math.min(storageCap, planet.resources.deuterium + deutGain),
        lastTickAt: new Date(),
      },
    });
  }
}
