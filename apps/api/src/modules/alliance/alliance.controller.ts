import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AllianceService } from "./alliance.service";

@Controller("alliances")
@UseGuards(JwtAuthGuard)
export class AllianceController {
  constructor(private readonly alliance: AllianceService) {}

  @Get("mine")
  mine(@CurrentUser() user: { userId: string }) {
    return this.alliance.getMine(user.userId);
  }

  @Post()
  create(
    @CurrentUser() user: { userId: string },
    @Body() body: { tag: string; name: string },
  ) {
    return this.alliance.create(user.userId, body.tag, body.name);
  }

  @Post(":id/messages")
  message(
    @CurrentUser() user: { userId: string },
    @Param("id") id: string,
    @Body("content") content: string,
  ) {
    return this.alliance.postMessage(user.userId, id, content);
  }
}
