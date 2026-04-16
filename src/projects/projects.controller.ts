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
import { ApiStandardResponse } from "src/common/decorators/api-standard-response.decorator";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { EmptyResponseDto } from "src/common/dto/empty-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { NotEmptyPipe } from "src/pipes/not-empty.pipe";
import { Team } from "src/teams/team.entity";
import { GetUser } from "src/users/get-user.decorator";
import { Role } from "src/users/user-role.decorator";
import { UserRole } from "src/users/user-role.enum";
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

  @ApiStandardResponse(Project, { status: 201 })
  @Version("1")
  @Role(UserRole.ADMIN)
  @Post()
  async createProject(
    @Body() createProjectDto: CreateProjectDto,
    @GetUser() user: User,
  ): Promise<Project> {
    return this.projectsService.createProject(createProjectDto, user);
  }

  @ApiStandardResponse(Project, { isPaginated: true })
  @Version("1")
  @Get()
  getProjects(
    @Query() filterProjectDto: FilterProjectDto,
  ): Promise<PaginationResponseDto<Project>> {
    return this.projectsService.getProjects(filterProjectDto);
  }

  @ApiStandardResponse(Project)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Patch("/:id")
  async updateProject(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.updateProject(id, updateProjectDto);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Delete("/:id")
  async deleteProject(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<DeleteResponseDto> {
    return this.projectsService.deleteProject(id);
  }

  @ApiStandardResponse(User, { isPaginated: true })
  @Version("1")
  @Get("/:id/members")
  async getMembers(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.projectsService.getMembers(id, searchFilterDto);
  }

  @ApiStandardResponse(EmptyResponseDto, { status: 201 })
  @Version("1")
  @Role(UserRole.ADMIN)
  @Post("/:id/members")
  async addMembers(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<EmptyResponseDto> {
    return this.projectsService.addMembers(id, modifyProjectMemberDto);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Delete("/:id/users")
  async deleteMember(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMembersDto: ModifyProjectMembersDto,
  ): Promise<DeleteResponseDto> {
    return this.projectsService.deleteMembers(id, modifyProjectMembersDto);
  }

  @ApiStandardResponse(Team, { isPaginated: true })
  @Version("1")
  @Get("/:id/teams")
  async getTeams(
    @Param("id", ParseIntPipe) id: number,
    @Query() searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<Team>> {
    return this.projectsService.getTeams(id, searchFilterDto);
  }

  @ApiStandardResponse(EmptyResponseDto, { status: 201 })
  @Version("1")
  @Role(UserRole.ADMIN)
  @Post("/:id/teams")
  async addTeams(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<EmptyResponseDto> {
    return this.projectsService.addTeams(id, modifyProjectMemberDto);
  }

  @ApiStandardResponse(DeleteResponseDto)
  @Version("1")
  @Role(UserRole.ADMIN)
  @Delete("/:id/teams")
  async deleteTeams(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<DeleteResponseDto> {
    return this.projectsService.deleteTeams(id, modifyProjectMemberDto);
  }
}
