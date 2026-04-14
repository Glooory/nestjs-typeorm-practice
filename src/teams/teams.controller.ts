import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Version,
} from "@nestjs/common";
import { ApiPaginatedResponse } from "src/common/decorators/api-paginated-response.decorator";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { User } from "src/users/user.entity";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { ModifyTeamUsersDto } from "./dto/modify-team-users.dto";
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

  @ApiPaginatedResponse(Team)
  @Version("1")
  @Get()
  async getTeams(
    @Query() filterTeamDto: FilterTeamDto,
  ): Promise<PaginationResponseDto<Team>> {
    return this.teamsService.getTeams(filterTeamDto);
  }

  @Version("1")
  @Get("/:id")
  async getTeam(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.getTeam(id);
  }

  @Version("1")
  @Post("/:id/users")
  async addUsersToTeam(
    @Param("id", ParseIntPipe) id: number,
    @Body() addTeamUsersDto: ModifyTeamUsersDto,
  ) {
    return this.teamsService.addTeamUsers(id, addTeamUsersDto);
  }

  @ApiPaginatedResponse(User)
  @Version("1")
  @Get("/:id/users")
  async getTeamUsers(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.teamsService.getTeamUsers(id, searchFilterDto);
  }

  @Version("1")
  @Delete("/:id/users")
  async deleteTeamUsers(
    @Param("id", ParseIntPipe) id: number,
    @Body() modifyTeamUsersDto: ModifyTeamUsersDto,
  ) {
    return this.teamsService.deleteTeamUsers(id, modifyTeamUsersDto);
  }
}
