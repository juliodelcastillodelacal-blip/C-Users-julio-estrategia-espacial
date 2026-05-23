import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { ShipyardService } from "./shipyard.service";

@Controller("planets/:planetId/shipyard")
@UseGuards(JwtAuthGuard)
export class ShipyardController {
  constructor(private readonly shipyard: ShipyardService) {}

  @Post("build")
  build(
    @CurrentUser() user: { userId: string },
    @Param("planetId") planetId: string,
    @Body() body: { type: string; quantity?: number },
  ) {
    return this.shipyard.queueBuild(user.userId, planetId, body.type, body.quantity ?? 1);
  }
}
