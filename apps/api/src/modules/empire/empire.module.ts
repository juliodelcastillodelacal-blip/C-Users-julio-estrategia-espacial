import { Module } from "@nestjs/common";
import { EmpireController } from "./empire.controller";
import { EmpireService } from "./empire.service";

@Module({
  controllers: [EmpireController],
  providers: [EmpireService],
  exports: [EmpireService],
})
export class EmpireModule {}
