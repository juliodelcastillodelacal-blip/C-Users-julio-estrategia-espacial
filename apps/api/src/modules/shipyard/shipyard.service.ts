import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from "@nestjs/common";
import { getShipDef, scaledCost } from "@imperio/game-engine";
import { JobsService } from "../../jobs/jobs.service";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ShipyardService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => JobsService))
    private readonly jobs: JobsService,
  ) {}

  async queueBuild(userId: string, planetId: string, shipType: string, quantity: number) {
    quantity = Math.max(1, Math.min(quantity, 100));
    const def = getShipDef(shipType);
    if (!def) throw new BadRequestException("Tipo de nave desconocido");

    const planet = await this.prisma.planet.findFirst({
      where: { id: planetId, userId },
      include: { resources: true, buildings: true, shipQueues: true },
    });
    if (!planet?.resources) throw new NotFoundException("Planeta no encontrado");

    const shipyardLevel = planet.buildings.find((b) => b.type === "shipyard")?.level ?? 0;
    if (shipyardLevel < def.minShipyard) {
      throw new BadRequestException(`Astillero nivel ${def.minShipyard} requerido`);
    }

    const unitCost = scaledCost(def.cost, 0, 1.4);
    const total = {
      metal: unitCost.metal * quantity,
      crystal: unitCost.crystal * quantity,
      deuterium: unitCost.deuterium * quantity,
    };
    const r = planet.resources;
    if (r.metal < total.metal || r.crystal < total.crystal || r.deuterium < total.deuterium) {
      throw new BadRequestException("Recursos insuficientes");
    }

    const durationSec = def.buildSeconds * quantity * Math.pow(0.95, shipyardLevel);
    const completesAt = new Date(Date.now() + durationSec * 1000);

    const queue = await this.prisma.$transaction(async (tx) => {
      await tx.planetResources.update({
        where: { planetId },
        data: {
          metal: r.metal - total.metal,
          crystal: r.crystal - total.crystal,
          deuterium: r.deuterium - total.deuterium,
        },
      });
      return tx.shipQueue.create({
        data: { planetId, shipType, quantity, completesAt },
      });
    });

    await this.jobs.scheduleShipComplete(queue.id, planetId, completesAt);
    return { shipType, quantity, completesAt, queueId: queue.id };
  }

  async completeShipBuild(queueId: string) {
    const queue = await this.prisma.shipQueue.findUnique({ where: { id: queueId } });
    if (!queue) return;

    await this.prisma.$transaction([
      this.prisma.planetShip.upsert({
        where: {
          planetId_type: { planetId: queue.planetId, type: queue.shipType },
        },
        create: {
          planetId: queue.planetId,
          type: queue.shipType,
          amount: queue.quantity,
        },
        update: { amount: { increment: queue.quantity } },
      }),
      this.prisma.shipQueue.delete({ where: { id: queueId } }),
    ]);
  }
}
