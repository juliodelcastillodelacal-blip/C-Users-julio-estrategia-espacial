import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class EspionageService {
  constructor(private readonly prisma: PrismaService) {}

  /** P_d = E_d / (E_a + E_d) — probabilidad de detección */
  detectionProbability(attackerEspionage: number, defenderEspionage: number): number {
    const sum = attackerEspionage + defenderEspionage;
    if (sum <= 0) return 0.5;
    return defenderEspionage / sum;
  }

  async runEspionage(
    spyUserId: string,
    targetPlanetId: string,
    coords: string,
    probeCount: number,
  ) {
    const target = await this.prisma.planet.findUnique({
      where: { id: targetPlanetId },
      include: {
        resources: true,
        buildings: true,
        ships: true,
        defenses: true,
        user: { include: { research: true } },
      },
    });
    if (!target) return null;

    const spyTech = await this.prisma.research.findUnique({
      where: { userId_type: { userId: spyUserId, type: "espionage" } },
    });
    const defTech = target.user.research.find((r) => r.type === "espionage");
    const spyLevel = spyTech?.level ?? 0;
    const defLevel = defTech?.level ?? 0;

    const detected =
      Math.random() < this.detectionProbability(spyLevel, defLevel);

    const report: Record<string, unknown> = { coords, detected, probeCount };

    if (spyLevel >= 2) {
      report.resources = target.resources;
    }
    if (spyLevel >= 4) {
      report.fleets = target.ships;
    }
    if (spyLevel >= 6) {
      report.defenses = target.defenses;
    }
    if (spyLevel >= 8) {
      report.buildings = target.buildings;
    }
    if (spyLevel >= 10) {
      report.research = target.user.research;
    }

    const saved = await this.prisma.espionageReport.create({
      data: {
        spyUserId,
        targetPlanetId,
        coords,
        detected,
        reportJson: report,
      },
    });

    if (detected) {
      await this.prisma.notification.create({
        data: {
          userId: target.userId,
          type: "espionage",
          title: "¡Actividad de espionaje detectada!",
          body: coords,
          payload: { reportId: saved.id },
        },
      });
    }

    await this.prisma.notification.create({
      data: {
        userId: spyUserId,
        type: "espionage",
        title: detected ? "Espionaje detectado" : "Informe de espionaje",
        body: coords,
        payload: { reportId: saved.id, report },
      },
    });

    return saved;
  }

  async getReports(userId: string) {
    return this.prisma.espionageReport.findMany({
      where: { spyUserId: userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }
}
