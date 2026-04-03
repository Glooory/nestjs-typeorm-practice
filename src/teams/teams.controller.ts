import { Body, Controller, Get, Post, Query, Version } from "@nestjs/common";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { Team } from "./team.entity";
import { TeamsService } from "./teams.service";

@Controller("teams")
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @Version("1")
  @Post()
  async createTeam(@Body() createTeamDto: CreateTeamDto) {
    return this.teamsService.createTeam(createTeamDto);
  }

  @Version("1")
  @Get()
  async getTeams(@Query() filterTeamDto: FilterTeamDto): Promise<Team[]> {
    return this.teamsService.getTeams(filterTeamDto);
  }
}
