import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { BuildingsService } from "./buildings.service";

@Controller("planets/:planetId/buildings")
@UseGuards(JwtAuthGuard)
export class BuildingsController {
  constructor(private readonly buildings: BuildingsService) {}

  @Post("upgrade")
  upgrade(
    @CurrentUser() user: { userId: string },
    @Param("planetId") planetId: string,
    @Body("type") type: string,
  ) {
    return this.buildings.queueUpgrade(user.userId, planetId, type);
  }

  @Post("cancel")
  cancel(
    @CurrentUser() user: { userId: string },
    @Param("planetId") planetId: string,
    @Body("queueId") queueId: string,
  ) {
    return this.buildings.cancelUpgrade(user.userId, planetId, queueId);
  }
}
