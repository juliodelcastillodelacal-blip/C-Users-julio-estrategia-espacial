import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { FleetService, SendFleetDto } from "./fleet.service";

@Controller("fleets")
@UseGuards(JwtAuthGuard)
export class FleetController {
  constructor(private readonly fleet: FleetService) {}

  @Get()
  list(@CurrentUser() user: { userId: string }) {
    return this.fleet.getActiveFleets(user.userId);
  }

  @Post("planets/:planetId/send")
  send(
    @CurrentUser() user: { userId: string },
    @Param("planetId") planetId: string,
    @Body() dto: SendFleetDto,
  ) {
    return this.fleet.sendFleet(user.userId, planetId, dto);
  }
}
