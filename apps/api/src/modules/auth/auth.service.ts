import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { username: dto.username }] },
    });
    if (exists) throw new ConflictException("Usuario o email ya registrado");

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        passwordHash,
      },
      select: { id: true, username: true, email: true, createdAt: true },
    });

    await this.bootstrapEmpire(user.id, dto.username);
    return this.issueTokens(user.id, user.username);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException("Credenciales inválidas");

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException("Credenciales inválidas");

    return this.issueTokens(user.id, user.username);
  }

  private async issueTokens(userId: string, username: string) {
    const accessToken = await this.jwt.signAsync({ sub: userId, username });
    return {
      accessToken,
      user: { id: userId, username },
    };
  }

  /** Crea planeta homeworld inicial para nuevo jugador */
  private async bootstrapEmpire(userId: string, username: string) {
    const galaxy = 1;
    const system = Math.floor(Math.random() * 400) + 1;
    const position = Math.floor(Math.random() * 15) + 1;

    await this.prisma.planet.create({
      data: {
        userId,
        name: `Colonia ${username}`,
        galaxy,
        system,
        position,
        resources: {
          create: { metal: 500, crystal: 500, deuterium: 0 },
        },
        buildings: {
          create: [
            { type: "metalMine", level: 1 },
            { type: "crystalMine", level: 1 },
            { type: "solarPlant", level: 1 },
            { type: "metalStorage", level: 1 },
          ],
        },
      },
    });
  }
}
