import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from "@nestjs/common";
import { buildDurationSeconds, scaledCost } from "@imperio/game-engine";
import { JobsService } from "../../jobs/jobs.service";
import { PrismaService } from "../../prisma/prisma.service";

const BUILDING_BASE_COST: Record<string, { metal: number; crystal: number; deuterium: number }> = {
  metalMine: { metal: 60, crystal: 15, deuterium: 0 },
  crystalMine: { metal: 48, crystal: 24, deuterium: 0 },
  deuteriumSynthesizer: { metal: 225, crystal: 75, deuterium: 0 },
  solarPlant: { metal: 75, crystal: 30, deuterium: 0 },
  fusionReactor: { metal: 900, crystal: 360, deuterium: 180 },
  robotFactory: { metal: 400, crystal: 120, deuterium: 200 },
  naniteFactory: { metal: 1000000, crystal: 500000, deuterium: 100000 },
  shipyard: { metal: 400, crystal: 200, deuterium: 0 },
  researchLab: { metal: 200, crystal: 400, deuterium: 0 },
  metalStorage: { metal: 1000, crystal: 0, deuterium: 0 },
  crystalStorage: { metal: 1000, crystal: 500, deuterium: 0 },
  deuteriumTank: { metal: 1000, crystal: 1000, deuterium: 0 },
};

@Injectable()
export class BuildingsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => JobsService))
    private readonly jobs: JobsService,
  ) {}

  async queueUpgrade(userId: string, planetId: string, buildingType: string) {
    const planet = await this.prisma.planet.findFirst({
      where: { id: planetId, userId },
      include: { resources: true, buildings: true, buildQueues: true },
    });
    if (!planet?.resources) throw new NotFoundException("Planeta no encontrado");

    if (planet.buildQueues.some((q) => q.buildingType === buildingType)) {
      throw new BadRequestException("Ya hay mejora en curso para este edificio");
    }

    const building = planet.buildings.find((b) => b.type === buildingType);
    const currentLevel = building?.level ?? 0;
    const base = BUILDING_BASE_COST[buildingType];
    if (!base) throw new BadRequestException("Edificio desconocido");

    const cost = scaledCost(base, currentLevel);
    const r = planet.resources;
    if (r.metal < cost.metal || r.crystal < cost.crystal || r.deuterium < cost.deuterium) {
      throw new BadRequestException("Recursos insuficientes");
    }

    const robot = planet.buildings.find((b) => b.type === "robotFactory")?.level ?? 0;
    const nanite = planet.buildings.find((b) => b.type === "naniteFactory")?.level ?? 0;
    const durationSec = buildDurationSeconds(30, currentLevel, robot, nanite);
    const completesAt = new Date(Date.now() + durationSec * 1000);

    const queue = await this.prisma.$transaction(async (tx) => {
      await tx.planetResources.update({
        where: { planetId },
        data: {
          metal: r.metal - cost.metal,
          crystal: r.crystal - cost.crystal,
          deuterium: r.deuterium - cost.deuterium,
        },
      });
      return tx.buildQueue.create({
        data: {
          planetId,
          buildingType,
          targetLevel: currentLevel + 1,
          completesAt,
        },
      });
    });

    await this.jobs.scheduleBuildComplete(queue.id, planetId, completesAt);

    return { buildingType, targetLevel: currentLevel + 1, completesAt, queueId: queue.id };
  }

  async cancelUpgrade(userId: string, planetId: string, queueId: string) {
    const queue = await this.prisma.buildQueue.findFirst({
      where: { id: queueId, planet: { userId, id: planetId } },
    });
    if (!queue) throw new NotFoundException("Cola no encontrada");
    await this.prisma.buildQueue.delete({ where: { id: queueId } });
    return { cancelled: true };
  }

  async completeBuild(queueId: string) {
    const queue = await this.prisma.buildQueue.findUnique({ where: { id: queueId } });
    if (!queue) return;

    await this.prisma.$transaction([
      this.prisma.building.upsert({
        where: {
          planetId_type: { planetId: queue.planetId, type: queue.buildingType },
        },
        create: {
          planetId: queue.planetId,
          type: queue.buildingType,
          level: queue.targetLevel,
        },
        update: { level: queue.targetLevel },
      }),
      this.prisma.buildQueue.delete({ where: { id: queueId } }),
    ]);
  }
}
