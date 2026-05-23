import { Module, forwardRef } from "@nestjs/common";
import { JobsModule } from "../../jobs/jobs.module";
import { BuildingsController } from "./buildings.controller";
import { BuildingsService } from "./buildings.service";

@Module({
  imports: [forwardRef(() => JobsModule)],
  controllers: [BuildingsController],
  providers: [BuildingsService],
  exports: [BuildingsService],
})
export class BuildingsModule {}
