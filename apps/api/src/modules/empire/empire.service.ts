import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class EmpireService {
  constructor(private readonly prisma: PrismaService) {}

  async getPlanets(userId: string) {
    return this.prisma.planet.findMany({
      where: { userId },
      include: {
        resources: true,
        buildings: true,
        ships: true,
        buildQueues: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async getPlanet(userId: string, planetId: string) {
    const planet = await this.prisma.planet.findFirst({
      where: { id: planetId, userId },
      include: {
        resources: true,
        buildings: true,
        ships: true,
        defenses: true,
        buildQueues: true,
        shipQueues: true,
        moons: true,
      },
    });
    if (!planet) throw new NotFoundException("Planeta no encontrado");
    return planet;
  }
}
