import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AllianceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, tag: string, name: string) {
    const member = await this.prisma.allianceMember.findUnique({ where: { userId } });
    if (member) throw new BadRequestException("Ya perteneces a una alianza");

    return this.prisma.$transaction(async (tx) => {
      const alliance = await tx.alliance.create({
        data: { tag: tag.toUpperCase(), name, description: "" },
      });
      await tx.allianceMember.create({
        data: { allianceId: alliance.id, userId, rank: "founder" },
      });
      return alliance;
    });
  }

  async getMine(userId: string) {
    const member = await this.prisma.allianceMember.findUnique({
      where: { userId },
      include: {
        alliance: {
          include: {
            members: { include: { user: { select: { id: true, username: true } } } },
            messages: { orderBy: { createdAt: "desc" }, take: 50 },
          },
        },
      },
    });
    return member?.alliance ?? null;
  }

  async postMessage(userId: string, allianceId: string, content: string) {
    const member = await this.prisma.allianceMember.findFirst({
      where: { userId, allianceId },
    });
    if (!member) throw new BadRequestException("No eres miembro");

    return this.prisma.allianceMessage.create({
      data: { allianceId, userId, content },
    });
  }
}
