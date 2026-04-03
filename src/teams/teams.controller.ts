import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Version,
} from "@nestjs/common";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { Team } from "./team.entity";
import { TeamsService } from "./teams.service";
import { AddTeamUsersDto } from "./dto/add-team-users.dto";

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

  @Version("1")
  @Get("/:id")
  async getTeam(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.getTeam(id);
  }

  @Version("1")
  @Post("/:id/users")
  async addUsersToTeam(@Param("id", ParseIntPipe) id: number, @Body() addTeamUsersDto: AddTeamUsersDto) {
    return this.teamsService.addUsersToTeam(id, addTeamUsersDto);
  }

  @Version("1")
  @Get("/:id/users")
  async getTeamUsers(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.getTeamUsers(id);
  }
}
