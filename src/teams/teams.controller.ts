import { Body, Controller, Post, Version } from "@nestjs/common";
import { CreateTeamDto } from "./dto/create-team.dto";
import { TeamsService } from "./teams.service";

@Controller("teams")
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @Version("1")
  @Post()
  async createTeam(@Body() createTeamDto: CreateTeamDto) {
    return this.teamsService.createTeam(createTeamDto);
  }
}
