import { Global, Module, forwardRef } from "@nestjs/common";
import { BuildingsModule } from "../modules/buildings/buildings.module";
import { EconomyModule } from "../modules/economy/economy.module";
import { FleetModule } from "../modules/fleet/fleet.module";
import { GameModule } from "../modules/game/game.module";
import { ResearchModule } from "../modules/research/research.module";
import { ShipyardModule } from "../modules/shipyard/shipyard.module";
import { JobsService } from "./jobs.service";

@Global()
@Module({
  imports: [
    EconomyModule,
    GameModule,
    forwardRef(() => BuildingsModule),
    forwardRef(() => ResearchModule),
    forwardRef(() => ShipyardModule),
    forwardRef(() => FleetModule),
  ],
  providers: [JobsService],
  exports: [JobsService],
})
export class JobsModule {}
