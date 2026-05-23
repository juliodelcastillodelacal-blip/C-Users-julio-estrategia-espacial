import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from "@nestjs/common";
import {
  fuelConsumption,
  getShipDef,
  systemDistance,
  travelTimeSeconds,
} from "@imperio/game-engine";
import { JobsService } from "../../jobs/jobs.service";
import { PrismaService } from "../../prisma/prisma.service";
import { CombatService } from "../combat/combat.service";
import { EspionageService } from "../espionage/espionage.service";

export interface SendFleetDto {
  mission: string;
  destGalaxy: number;
  destSystem: number;
  destPosition: number;
  ships: Record<string, number>;
  metal?: number;
  crystal?: number;
  deuterium?: number;
}

@Injectable()
export class FleetService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => JobsService))
    private readonly jobs: JobsService,
    private readonly combat: CombatService,
    private readonly espionage: EspionageService,
  ) {}

  async getActiveFleets(userId: string) {
    return this.prisma.fleet.findMany({
      where: { ownerId: userId, status: { in: ["traveling", "returning"] } },
      include: { ships: true, originPlanet: true },
      orderBy: { arrivalAt: "asc" },
    });
  }

  async sendFleet(userId: string, originPlanetId: string, dto: SendFleetDto) {
    const origin = await this.prisma.planet.findFirst({
      where: { id: originPlanetId, userId },
      include: { resources: true, ships: true },
    });
    if (!origin?.resources) throw new NotFoundException("Planeta origen no encontrado");

    const totalShips = Object.values(dto.ships).reduce((a, b) => a + (b || 0), 0);
    if (totalShips <= 0) throw new BadRequestException("Envía al menos una nave");

    for (const [type, count] of Object.entries(dto.ships)) {
      if (!count) continue;
      const owned = origin.ships.find((s) => s.type === type)?.amount ?? 0;
      if (owned < count) throw new BadRequestException(`Naves insuficientes: ${type}`);
    }

    let minSpeed = Infinity;
    let fuelBase = 0;
    for (const [type, count] of Object.entries(dto.ships)) {
      if (!count) continue;
      const def = getShipDef(type);
      if (!def) throw new BadRequestException(`Nave desconocida: ${type}`);
      minSpeed = Math.min(minSpeed, def.speed);
      fuelBase += def.fuelConsumption * count;
    }

    const distance = systemDistance(
      origin.galaxy,
      origin.system,
      dto.destGalaxy,
      dto.destSystem,
    );
    const speedFactor = await this.configSpeedFactor(userId);
    const travelSec = travelTimeSeconds(distance, minSpeed, speedFactor);
    const fuel = fuelConsumption(fuelBase, distance, totalShips);

    if (origin.resources.deuterium < fuel) {
      throw new BadRequestException(`Deuterio insuficiente para combustible (necesitas ${fuel})`);
    }

    const arrivalAt = new Date(Date.now() + travelSec * 1000);

    const fleet = await this.prisma.$transaction(async (tx) => {
      await tx.planetResources.update({
        where: { planetId: originPlanetId },
        data: { deuterium: origin.resources.deuterium - fuel },
      });

      for (const [type, count] of Object.entries(dto.ships)) {
        if (!count) continue;
        await tx.planetShip.update({
          where: { planetId_type: { planetId: originPlanetId, type } },
          data: { amount: { decrement: count } },
        });
      }

      return tx.fleet.create({
        data: {
          ownerId: userId,
          mission: dto.mission,
          originPlanetId,
          destGalaxy: dto.destGalaxy,
          destSystem: dto.destSystem,
          destPosition: dto.destPosition,
          arrivalAt,
          metalCargo: dto.metal ?? 0,
          crystalCargo: dto.crystal ?? 0,
          deuteriumCargo: dto.deuterium ?? 0,
          ships: {
            create: Object.entries(dto.ships)
              .filter(([, c]) => c > 0)
              .map(([type, amount]) => ({ type, amount })),
          },
        },
        include: { ships: true },
      });
    });

    await this.jobs.scheduleFleetArrival(fleet.id, arrivalAt);
    return { fleet, travelSeconds: travelSec, fuelUsed: fuel, arrivalAt };
  }

  private async configSpeedFactor(userId: string): Promise<number> {
    const drive = await this.prisma.research.findUnique({
      where: { userId_type: { userId, type: "combustionDrive" } },
    });
    const level = drive?.level ?? 0;
    return Math.max(0.5, 1 - level * 0.02);
  }

  async processArrival(fleetId: string) {
    const fleet = await this.prisma.fleet.findUnique({
      where: { id: fleetId },
      include: { ships: true, originPlanet: true },
    });
    if (!fleet) return;

    if (fleet.status === "returning") {
      await this.completeReturn(fleet);
      return;
    }

    if (fleet.status !== "traveling") return;

    if (fleet.mission === "attack") {
      await this.combat.resolveAttack(fleet);
      return;
    }

    if (fleet.mission === "transport") {
      const target = await this.prisma.planet.findFirst({
        where: {
          galaxy: fleet.destGalaxy,
          system: fleet.destSystem,
          position: fleet.destPosition,
          isMoon: false,
        },
        include: { resources: true },
      });
      if (target?.resources) {
        await this.prisma.planetResources.update({
          where: { planetId: target.id },
          data: {
            metal: { increment: fleet.metalCargo },
            crystal: { increment: fleet.crystalCargo },
            deuterium: { increment: fleet.deuteriumCargo },
          },
        });
      }
    }

    if (fleet.mission === "espionage") {
      const target = await this.prisma.planet.findFirst({
        where: {
          galaxy: fleet.destGalaxy,
          system: fleet.destSystem,
          position: fleet.destPosition,
          isMoon: false,
        },
      });
      if (target) {
        const probes = fleet.ships.find((s) => s.type === "espionageProbe")?.amount ?? 1;
        await this.espionage.runEspionage(
          fleet.ownerId,
          target.id,
          `[${fleet.destGalaxy}:${fleet.destSystem}:${fleet.destPosition}]`,
          probes,
        );
      }
    }

    await this.scheduleReturn(fleet);
  }

  private async scheduleReturn(fleet: {
    id: string;
    ownerId: string;
    originPlanetId: string;
    ships: { type: string; amount: number }[];
    destGalaxy: number;
    destSystem: number;
  }) {
    const origin = await this.prisma.planet.findUnique({ where: { id: fleet.originPlanetId } });
    if (!origin) return;

    const distance = systemDistance(
      fleet.destGalaxy,
      fleet.destSystem,
      origin.galaxy,
      origin.system,
    );
    const travelSec = travelTimeSeconds(distance, 10000, 1);
    const returnAt = new Date(Date.now() + travelSec * 1000);

    await this.prisma.fleet.update({
      where: { id: fleet.id },
      data: { status: "returning", arrivalAt: returnAt },
    });

    await this.jobs.scheduleFleetArrival(fleet.id, returnAt);
  }

  async completeReturn(fleet: { id: string; originPlanetId: string; ships: { type: string; amount: number }[] }) {
    for (const s of fleet.ships) {
      await this.prisma.planetShip.upsert({
        where: {
          planetId_type: { planetId: fleet.originPlanetId, type: s.type },
        },
        create: { planetId: fleet.originPlanetId, type: s.type, amount: s.amount },
        update: { amount: { increment: s.amount } },
      });
    }
    await this.prisma.fleet.delete({ where: { id: fleet.id } });
  }
}
