import { Module, forwardRef } from "@nestjs/common";
import { JobsModule } from "../../jobs/jobs.module";
import { ShipyardController } from "./shipyard.controller";
import { ShipyardService } from "./shipyard.service";

@Module({
  imports: [forwardRef(() => JobsModule)],
  controllers: [ShipyardController],
  providers: [ShipyardService],
  exports: [ShipyardService],
})
export class ShipyardModule {}
