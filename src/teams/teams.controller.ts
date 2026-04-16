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
import { ApiStandardResponse } from "src/common/decorators/api-standard-response.decorator";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { Role } from "src/users/user-role.decorator";
import { UserRole } from "src/users/user-role.enum";
import { User } from "src/users/user.entity";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { ModifyTeamUsersDto } from "./dto/modify-team-users.dto";
import { Team } from "./team.entity";
import { TeamsService } from "./teams.service";

@Controller("teams")
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @ApiStandardResponse(Team, { status: 201 })
  @Version("1")
  @Role(UserRole.ADMIN)
  @Post()
  async createTeam(@Body() createTeamDto: CreateTeamDto) {
    return this.teamsService.createTeam(createTeamDto);
  }

  @ApiStandardResponse(Team, { isPaginated: true })
  @Version("1")
  @Get()
  async getTeams(
    @Query() filterTeamDto: FilterTeamDto,
  ): Promise<PaginationResponseDto<Team>> {
    return this.teamsService.getTeams(filterTeamDto);
  }

  @ApiStandardResponse(Team)
  @Version("1")
  @Get("/:id")
  async getTeam(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.getTeam(id);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Delete("/:id")
  async deleteTeam(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<DeleteResponseDto> {
    return this.teamsService.deleteTeam(id);
  }

  @ApiStandardResponse(Team, { status: 201 })
  @Version("1")
  @Role(UserRole.ADMIN)
  @Post("/:id/users")
  async addUsersToTeam(
    @Param("id", ParseIntPipe) id: number,
    @Body() addTeamUsersDto: ModifyTeamUsersDto,
  ) {
    return this.teamsService.addTeamUsers(id, addTeamUsersDto);
  }

  @ApiStandardResponse(User, { isPaginated: true })
  @Version("1")
  @Get("/:id/users")
  async getTeamUsers(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.teamsService.getTeamUsers(id, searchFilterDto);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Delete("/:id/users")
  async deleteTeamUsers(
    @Param("id", ParseIntPipe) id: number,
    @Body() modifyTeamUsersDto: ModifyTeamUsersDto,
  ): Promise<DeleteResponseDto> {
    return this.teamsService.deleteTeamUsers(id, modifyTeamUsersDto);
  }
}
