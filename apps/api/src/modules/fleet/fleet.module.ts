import { Module, forwardRef } from "@nestjs/common";
import { JobsModule } from "../../jobs/jobs.module";
import { CombatModule } from "../combat/combat.module";
import { EspionageModule } from "../espionage/espionage.module";
import { FleetController } from "./fleet.controller";
import { FleetService } from "./fleet.service";

@Module({
  imports: [forwardRef(() => JobsModule), CombatModule, EspionageModule],
  controllers: [FleetController],
  providers: [FleetService],
  exports: [FleetService],
})
export class FleetModule {}
