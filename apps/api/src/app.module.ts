import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JobsModule } from "./jobs/jobs.module";
import { AllianceModule } from "./modules/alliance/alliance.module";
import { AuthModule } from "./modules/auth/auth.module";
import { BuildingsModule } from "./modules/buildings/buildings.module";
import { EconomyModule } from "./modules/economy/economy.module";
import { EmpireModule } from "./modules/empire/empire.module";
import { EspionageModule } from "./modules/espionage/espionage.module";
import { FleetModule } from "./modules/fleet/fleet.module";
import { GalaxyModule } from "./modules/galaxy/galaxy.module";
import { GameModule } from "./modules/game/game.module";
import { ResearchModule } from "./modules/research/research.module";
import { ShipyardModule } from "./modules/shipyard/shipyard.module";
import { UniverseModule } from "./modules/universe/universe.module";
import { HealthModule } from "./modules/health/health.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    GameModule,
    JobsModule,
    AuthModule,
    EmpireModule,
    EconomyModule,
    BuildingsModule,
    ResearchModule,
    ShipyardModule,
    FleetModule,
    GalaxyModule,
    EspionageModule,
    AllianceModule,
    UniverseModule,
    HealthModule,
  ],
})
export class AppModule {}
