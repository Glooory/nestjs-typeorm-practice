import { Controller, Get, Version, VERSION_NEUTRAL } from "@nestjs/common";
import { AppService } from "./app.service";
import { SkipJwtAuth } from "./auth/skip-jwt-auth.decorator";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @SkipJwtAuth()
  @Version(VERSION_NEUTRAL)
  @Get("health")
  getHealth() {
    return this.appService.getHealth();
  }
}
