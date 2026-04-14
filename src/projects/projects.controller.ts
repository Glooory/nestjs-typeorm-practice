import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Version,
} from "@nestjs/common";
import { ApiPaginatedResponse } from "src/common/decorators/api-paginated-response.decorator";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { NotEmptyPipe } from "src/pipes/not-empty.pipe";
import { Team } from "src/teams/team.entity";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateProjectDto } from "./dto/create-project.dto";
import { FilterProjectDto } from "./dto/filter-project.dto";
import { ModifyProjectMembersDto } from "./dto/modify-project-members.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project } from "./project.entity";
import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Version("1")
  @Post()
  async createProject(
    @Body() createProjectDto: CreateProjectDto,
    @GetUser() user: User,
  ) {
    return this.projectsService.createProject(createProjectDto, user);
  }

  @ApiPaginatedResponse(Project)
  @Version("1")
  @Get()
  getProjects(
    @Query() filterProjectDto: FilterProjectDto,
  ): Promise<PaginationResponseDto<Project>> {
    return this.projectsService.getProjects(filterProjectDto);
  }

  @Version("1")
  @Patch("/:id")
  async updateProject(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.updateProject(id, updateProjectDto);
  }

  @ApiPaginatedResponse(User)
  @Version("1")
  @Get("/:id/members")
  async getMembers(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.projectsService.getMembers(id, searchFilterDto);
  }

  @Version("1")
  @Post("/:id/members")
  async addMembers(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ) {
    return this.projectsService.addMembers(id, modifyProjectMemberDto);
  }

  @Version("1")
  @Delete("/:id/users")
  async deleteMember(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMembersDto: ModifyProjectMembersDto,
  ) {
    return this.projectsService.deleteMembers(id, modifyProjectMembersDto);
  }

  @ApiPaginatedResponse(Team)
  @Version("1")
  @Get("/:id/teams")
  async getTeams(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<Team>> {
    return this.projectsService.getTeams(id, searchFilterDto);
  }

  @Version("1")
  @Post("/:id/teams")
  async addTeams(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ) {
    return this.projectsService.addTeams(id, modifyProjectMemberDto);
  }

  @Version("1")
  @Delete("/:id/teams")
  async deleteTeams(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ) {
    return this.projectsService.deleteTeams(id, modifyProjectMemberDto);
  }
}
