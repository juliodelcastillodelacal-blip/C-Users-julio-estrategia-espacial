import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

const EVENT_TYPES = ["pirates", "solar_storm", "relic", "invasion"] as const;

@Injectable()
export class UniverseService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedEventsIfEmpty();
  }

  private async seedEventsIfEmpty() {
    const count = await this.prisma.universeEvent.count();
    if (count > 0) return;

    const now = new Date();
    await this.prisma.universeEvent.createMany({
      data: [
        {
          type: "pirates",
          galaxy: 1,
          system: 42,
          payload: { threat: "medium", reward: { metal: 50000, crystal: 30000 } },
          startsAt: now,
          endsAt: new Date(now.getTime() + 86400000 * 2),
        },
        {
          type: "solar_storm",
          galaxy: 2,
          system: 100,
          payload: { energyPenalty: 0.2 },
          startsAt: now,
          endsAt: new Date(now.getTime() + 3600000 * 6),
        },
        {
          type: "relic",
          galaxy: 1,
          system: 200,
          payload: { researchBonus: "weapons", levels: 1 },
          startsAt: now,
        },
      ],
    });
  }

  async getActiveEvents() {
    const now = new Date();
    return this.prisma.universeEvent.findMany({
      where: {
        startsAt: { lte: now },
        OR: [{ endsAt: null }, { endsAt: { gte: now } }],
      },
      orderBy: { startsAt: "desc" },
    });
  }

  async spawnRandomEvent() {
    const type = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];
    const galaxy = Math.floor(Math.random() * 5) + 1;
    const system = Math.floor(Math.random() * 400) + 1;

    return this.prisma.universeEvent.create({
      data: {
        type,
        galaxy,
        system,
        payload: { auto: true },
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 86400000),
      },
    });
  }
}
