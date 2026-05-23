import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { ResearchService } from "./research.service";

@Controller("research")
@UseGuards(JwtAuthGuard)
export class ResearchController {
  constructor(private readonly research: ResearchService) {}

  @Get()
  list(@CurrentUser() user: { userId: string }) {
    return this.research.getResearch(user.userId);
  }

  @Post("planets/:planetId/queue")
  queue(
    @CurrentUser() user: { userId: string },
    @Param("planetId") planetId: string,
    @Body("type") type: string,
  ) {
    return this.research.queueResearch(user.userId, planetId, type);
  }
}
