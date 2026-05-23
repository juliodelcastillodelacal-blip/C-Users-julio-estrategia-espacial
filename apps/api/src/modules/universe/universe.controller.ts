import { Controller, Get } from "@nestjs/common";
import { UniverseService } from "./universe.service";

@Controller("universe/events")
export class UniverseController {
  constructor(private readonly universe: UniverseService) {}

  @Get()
  list() {
    return this.universe.getActiveEvents();
  }
}
