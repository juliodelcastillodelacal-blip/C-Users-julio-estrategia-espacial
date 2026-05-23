import { Module, forwardRef } from "@nestjs/common";
import { JobsModule } from "../../jobs/jobs.module";
import { ResearchController } from "./research.controller";
import { ResearchService } from "./research.service";

@Module({
  imports: [forwardRef(() => JobsModule)],
  controllers: [ResearchController],
  providers: [ResearchService],
  exports: [ResearchService],
})
export class ResearchModule {}
