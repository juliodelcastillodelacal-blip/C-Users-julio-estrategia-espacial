import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit, forwardRef } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Job, Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import { BuildingsService } from "../modules/buildings/buildings.service";
import { EconomyService } from "../modules/economy/economy.service";
import { FleetService } from "../modules/fleet/fleet.service";
import { GameGateway } from "../modules/game/game.gateway";
import { ResearchService } from "../modules/research/research.service";
import { ShipyardService } from "../modules/shipyard/shipyard.service";
import { PrismaService } from "../prisma/prisma.service";

export const QUEUE_NAMES = {
  ECONOMY: "economy",
  BUILD: "build",
  RESEARCH: "research",
  SHIP: "ship",
  FLEET: "fleet",
} as const;

@Injectable()
export class JobsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobsService.name);
  private connection!: IORedis;
  private queues!: Record<string, Queue>;
  private workers: Worker[] = [];

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly economy: EconomyService,
    @Inject(forwardRef(() => BuildingsService))
    private readonly buildings: BuildingsService,
    @Inject(forwardRef(() => ResearchService))
    private readonly research: ResearchService,
    @Inject(forwardRef(() => ShipyardService))
    private readonly shipyard: ShipyardService,
    @Inject(forwardRef(() => FleetService))
    private readonly fleet: FleetService,
    private readonly gameGateway: GameGateway,
  ) {}

  onModuleInit() {
    const redisUrl = this.config.get<string>("REDIS_URL", "redis://localhost:6379");
    this.connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

    this.queues = {
      [QUEUE_NAMES.ECONOMY]: new Queue(QUEUE_NAMES.ECONOMY, { connection: this.connection }),
      [QUEUE_NAMES.BUILD]: new Queue(QUEUE_NAMES.BUILD, { connection: this.connection }),
      [QUEUE_NAMES.RESEARCH]: new Queue(QUEUE_NAMES.RESEARCH, { connection: this.connection }),
      [QUEUE_NAMES.SHIP]: new Queue(QUEUE_NAMES.SHIP, { connection: this.connection }),
      [QUEUE_NAMES.FLEET]: new Queue(QUEUE_NAMES.FLEET, { connection: this.connection }),
    };

    this.startWorkers();
    this.scheduleEconomyTick();
    this.reschedulePendingJobs().catch((e) => this.logger.error(e));
  }

  async onModuleDestroy() {
    await Promise.all([
      ...this.workers.map((w) => w.close()),
      ...Object.values(this.queues).map((q) => q.close()),
      this.connection?.quit(),
    ]);
  }

  private startWorkers() {
    this.workers.push(
      new Worker(
        QUEUE_NAMES.ECONOMY,
        async (job) => {
          if (job.name === "tick-all") await this.economy.tickAllPlanets();
        },
        { connection: this.connection },
      ),
      new Worker(
        QUEUE_NAMES.BUILD,
        async (job) => {
          await this.buildings.completeBuild(job.data.queueId);
          await this.notifyPlanetOwner(job.data.planetId, "building", "Construcción completada");
        },
        { connection: this.connection },
      ),
      new Worker(
        QUEUE_NAMES.RESEARCH,
        async (job) => {
          await this.research.completeResearch(job.data.queueId);
          await this.notifyUser(job.data.userId, "research", "Investigación completada");
        },
        { connection: this.connection },
      ),
      new Worker(
        QUEUE_NAMES.SHIP,
        async (job) => {
          await this.shipyard.completeShipBuild(job.data.queueId);
          await this.notifyPlanetOwner(job.data.planetId, "building", "Naves construidas");
        },
        { connection: this.connection },
      ),
      new Worker(
        QUEUE_NAMES.FLEET,
        async (job) => {
          await this.fleet.processArrival(job.data.fleetId);
        },
        { connection: this.connection },
      ),
    );
  }

  private scheduleEconomyTick() {
    this.queues[QUEUE_NAMES.ECONOMY].add(
      "tick-all",
      {},
      { repeat: { every: 60_000 }, jobId: "economy-tick-all" },
    );
    this.logger.log("Cola economía: tick cada 60s");
  }

  private async reschedulePendingJobs() {
    const now = Date.now();

    const builds = await this.prisma.buildQueue.findMany();
    for (const b of builds) {
      await this.scheduleBuildComplete(b.id, b.planetId, b.completesAt);
    }

    const research = await this.prisma.researchQueue.findMany();
    for (const r of research) {
      await this.scheduleResearchComplete(r.id, r.userId, r.completesAt);
    }

    const ships = await this.prisma.shipQueue.findMany();
    for (const s of ships) {
      await this.scheduleShipComplete(s.id, s.planetId, s.completesAt);
    }

    const fleets = await this.prisma.fleet.findMany({
      where: { status: "traveling", arrivalAt: { gt: new Date(now) } },
    });
    for (const f of fleets) {
      await this.scheduleFleetArrival(f.id, f.arrivalAt);
    }

    this.logger.log("Colas pendientes re-programadas");
  }

  async scheduleBuildComplete(queueId: string, planetId: string, completesAt: Date) {
    const delay = Math.max(0, completesAt.getTime() - Date.now());
    await this.queues[QUEUE_NAMES.BUILD].add(
      "complete",
      { queueId, planetId },
      { delay, jobId: `build-${queueId}`, removeOnComplete: true },
    );
  }

  async scheduleResearchComplete(queueId: string, userId: string, completesAt: Date) {
    const delay = Math.max(0, completesAt.getTime() - Date.now());
    await this.queues[QUEUE_NAMES.RESEARCH].add(
      "complete",
      { queueId, userId },
      { delay, jobId: `research-${queueId}`, removeOnComplete: true },
    );
  }

  async scheduleShipComplete(queueId: string, planetId: string, completesAt: Date) {
    const delay = Math.max(0, completesAt.getTime() - Date.now());
    await this.queues[QUEUE_NAMES.SHIP].add(
      "complete",
      { queueId, planetId },
      { delay, jobId: `ship-${queueId}`, removeOnComplete: true },
    );
  }

  async scheduleFleetArrival(fleetId: string, arrivalAt: Date) {
    const delay = Math.max(0, arrivalAt.getTime() - Date.now());
    await this.queues[QUEUE_NAMES.FLEET].add(
      "arrive",
      { fleetId },
      { delay, jobId: `fleet-${fleetId}`, removeOnComplete: true },
    );
  }

  private async notifyPlanetOwner(planetId: string, type: string, title: string) {
    const planet = await this.prisma.planet.findUnique({
      where: { id: planetId },
      include: { resources: true },
    });
    if (!planet) return;
    await this.notifyUser(planet.userId, type, title, { planetId });
    if (planet.resources) {
      this.gameGateway.pushResources(planet.userId, planetId, planet.resources);
    }
  }

  private async notifyUser(userId: string, type: string, title: string, payload?: object) {
    await this.prisma.notification.create({
      data: { userId, type, title, body: title, payload: payload ?? {} },
    });
    this.gameGateway.emitToUser(userId, "notification", { type, title, payload });
  }
}
