import { Module } from "@nestjs/common";
import { EspionageController } from "./espionage.controller";
import { EspionageService } from "./espionage.service";

@Module({
  controllers: [EspionageController],
  providers: [EspionageService],
  exports: [EspionageService],
})
export class EspionageModule {}
