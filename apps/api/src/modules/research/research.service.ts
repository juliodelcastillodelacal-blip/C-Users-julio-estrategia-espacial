import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from "@nestjs/common";
import {
  getResearchDef,
  meetsPrerequisites,
  scaledCost,
} from "@imperio/game-engine";
import { JobsService } from "../../jobs/jobs.service";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ResearchService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => JobsService))
    private readonly jobs: JobsService,
  ) {}

  async getResearch(userId: string) {
    return this.prisma.research.findMany({ where: { userId } });
  }

  async queueResearch(userId: string, planetId: string, researchType: string) {
    const def = getResearchDef(researchType);
    if (!def) throw new BadRequestException("Tecnología desconocida");

    const active = await this.prisma.researchQueue.findFirst({ where: { userId } });
    if (active) throw new BadRequestException("Ya hay una investigación en curso");

    const planet = await this.prisma.planet.findFirst({
      where: { id: planetId, userId },
      include: { resources: true, buildings: true },
    });
    if (!planet?.resources) throw new NotFoundException("Planeta no encontrado");

    const labLevel = planet.buildings.find((b) => b.type === "researchLab")?.level ?? 0;
    if (labLevel < def.minLab) {
      throw new BadRequestException(`Laboratorio nivel ${def.minLab} requerido`);
    }

    const existing = await this.prisma.research.findUnique({
      where: { userId_type: { userId, type: researchType } },
    });
    const currentLevel = existing?.level ?? 0;

    const allResearch = await this.prisma.research.findMany({ where: { userId } });
    const levels: Record<string, number> = {};
    for (const r of allResearch) levels[r.type] = r.level;
    if (!meetsPrerequisites(researchType, levels)) {
      throw new BadRequestException("Requisitos tecnológicos no cumplidos");
    }

    const cost = scaledCost(def.baseCost, currentLevel, 2);
    const r = planet.resources;
    if (r.metal < cost.metal || r.crystal < cost.crystal || r.deuterium < cost.deuterium) {
      throw new BadRequestException("Recursos insuficientes");
    }

    const durationSec = Math.floor(def.baseSeconds * Math.pow(2, currentLevel) / (1 + labLevel * 0.1));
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
      return tx.researchQueue.create({
        data: {
          userId,
          planetId,
          researchType,
          targetLevel: currentLevel + 1,
          completesAt,
        },
      });
    });

    await this.jobs.scheduleResearchComplete(queue.id, userId, completesAt);
    return { researchType, targetLevel: currentLevel + 1, completesAt };
  }

  async completeResearch(queueId: string) {
    const queue = await this.prisma.researchQueue.findUnique({ where: { id: queueId } });
    if (!queue) return;

    await this.prisma.$transaction([
      this.prisma.research.upsert({
        where: { userId_type: { userId: queue.userId, type: queue.researchType } },
        create: {
          userId: queue.userId,
          type: queue.researchType,
          level: queue.targetLevel,
        },
        update: { level: queue.targetLevel },
      }),
      this.prisma.researchQueue.delete({ where: { id: queueId } }),
    ]);
  }
}
