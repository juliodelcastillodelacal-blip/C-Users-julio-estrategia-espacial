import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class GalaxyService {
  constructor(private readonly prisma: PrismaService) {}

  async getSystem(galaxy: number, system: number, viewerUserId?: string) {
    const planets = await this.prisma.planet.findMany({
      where: { galaxy, system, isMoon: false },
      include: {
        user: { select: { id: true, username: true } },
        moons: { select: { id: true, position: true, name: true } },
      },
      orderBy: { position: "asc" },
    });

    const debris = await this.prisma.debrisField.findMany({
      where: { galaxy, system },
    });

    const viewerAlliance = viewerUserId
      ? await this.prisma.allianceMember.findUnique({ where: { userId: viewerUserId } })
      : null;

    return {
      galaxy,
      system,
      slots: Array.from({ length: 15 }, (_, i) => {
        const pos = i + 1;
        const planet = planets.find((p) => p.position === pos);
        const deb = debris.find((d) => d.position === pos);
        return {
          position: pos,
          planet: planet
            ? {
                id: planet.id,
                name: planet.name,
                player: planet.user.username,
                playerId: planet.user.id,
                isOwn: planet.userId === viewerUserId,
                isAlly: false,
                moons: planet.moons,
              }
            : null,
          debris: deb ? { metal: deb.metal, crystal: deb.crystal } : null,
        };
      }),
    };
  }
}
