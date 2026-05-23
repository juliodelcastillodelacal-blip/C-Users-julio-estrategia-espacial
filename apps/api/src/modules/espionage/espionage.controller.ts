import { Controller, Get, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { EspionageService } from "./espionage.service";

@Controller("espionage")
@UseGuards(JwtAuthGuard)
export class EspionageController {
  constructor(private readonly espionage: EspionageService) {}

  @Get("reports")
  reports(@CurrentUser() user: { userId: string }) {
    return this.espionage.getReports(user.userId);
  }
}
