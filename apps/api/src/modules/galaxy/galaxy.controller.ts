import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { GalaxyService } from "./galaxy.service";

@Controller("galaxy")
@UseGuards(JwtAuthGuard)
export class GalaxyController {
  constructor(private readonly galaxy: GalaxyService) {}

  @Get(":g/:s")
  system(
    @CurrentUser() user: { userId: string },
    @Param("g") g: string,
    @Param("s") s: string,
  ) {
    return this.galaxy.getSystem(parseInt(g, 10), parseInt(s, 10), user.userId);
  }
}
