import { Module } from "@nestjs/common";
import { GameModule } from "../game/game.module";
import { EconomyService } from "./economy.service";

@Module({
  imports: [GameModule],
  providers: [EconomyService],
  exports: [EconomyService],
})
export class EconomyModule {}
