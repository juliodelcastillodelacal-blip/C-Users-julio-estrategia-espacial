import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { EmpireService } from "./empire.service";

@Controller("empire")
@UseGuards(JwtAuthGuard)
export class EmpireController {
  constructor(private readonly empire: EmpireService) {}

  @Get("planets")
  listPlanets(@CurrentUser() user: { userId: string }) {
    return this.empire.getPlanets(user.userId);
  }

  @Get("planets/:id")
  getPlanet(@CurrentUser() user: { userId: string }, @Param("id") id: string) {
    return this.empire.getPlanet(user.userId, id);
  }
}
