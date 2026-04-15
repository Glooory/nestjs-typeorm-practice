import { Injectable } from "@nestjs/common";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { EmptyResponseDto } from "src/common/dto/empty-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import {
  DEFAULT_PAGINATION_PAGE,
  DEFAULT_PAGINATION_PAGE_SIZE,
} from "src/constants/pagination";
import { Team } from "src/teams/team.entity";
import { TeamsRepository } from "src/teams/teams.repository";
import { User } from "src/users/user.entity";
import { UsersRepository } from "src/users/users.repository";
import { getPaginationOffset } from "src/utils";
import { validateStartAndEndAt } from "src/utils/date";
import { Brackets } from "typeorm";
import { CreateProjectDto } from "./dto/create-project.dto";
import { FilterProjectDto } from "./dto/filter-project.dto";
import { ModifyProjectMembersDto } from "./dto/modify-project-members.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project } from "./project.entity";
import { ProjectsRepository } from "./projects.repository";

@Injectable()
export class ProjectsService {
  constructor(
    private projectsRepository: ProjectsRepository,
    private usersRepository: UsersRepository,
    private teamsRepository: TeamsRepository,
  ) {}

  async getProjects(
    filterProjectDto: FilterProjectDto,
  ): Promise<PaginationResponseDto<Project>> {
    return this.projectsRepository.getProjects(filterProjectDto);
  }

  async createProject(
    createProjectDto: CreateProjectDto,
    user: User,
  ): Promise<Project> {
    return this.projectsRepository.createProject(createProjectDto, user);
  }

  async updateProject(
    id: number,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    const { name, startAt, endAt } = updateProjectDto;
    const exits = await this.projectsRepository.findOneById(id);

    const start = startAt ?? exits.startAt;
    const end = endAt ?? exits.endAt;

    validateStartAndEndAt(start, end);

    const project = await this.projectsRepository.save({
      ...exits,
      name,
      startAt: startAt,
      endAt: endAt,
    });

    return project;
  }

  async deleteProject(id: number): Promise<DeleteResponseDto> {
    await this.projectsRepository.softDelete(id);

    return new DeleteResponseDto(id);
  }

  async getMembers(
    id: number,
    searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    const {
      search,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = searchFilterDto || {};

    await this.projectsRepository.findOneById(id);

    const query = this.usersRepository
      .createQueryBuilder("user")
      .innerJoin("user.projects", "project", `project.id = :projectId`, {
        projectId: id,
      });

    if (search) {
      query.andWhere(
        new Brackets((qy) => {
          return qy
            .andWhere(`user.username ILIKE :username`, {
              username: `%${search}%`,
            })
            .orWhere(`user.email ILIKE :email`, {
              email: `%${search}%`,
            });
        }),
      );
    }

    const [users, total] = await query
      .orderBy("user.id", "ASC")
      .skip(getPaginationOffset(page, pageSize))
      .take(pageSize)
      .getManyAndCount();

    return new PaginationResponseDto(page, pageSize, total, users);
  }

  async addMembers(
    id: number,
    modifyProjectMembersDto: ModifyProjectMembersDto,
  ): Promise<EmptyResponseDto> {
    const { ids } = modifyProjectMembersDto;

    await this.projectsRepository.findOneById(id);

    await this.usersRepository.checkIfUserExists(ids);

    const [tableName, sourceCol, targetCol] =
      this.projectsRepository.getJunctionEntityNames("members");

    await this.projectsRepository
      .createQueryBuilder()
      .insert()
      .into(tableName)
      .values(
        ids.map((userId) => ({
          [sourceCol]: id,
          [targetCol]: userId,
        })),
      )
      .orIgnore()
      .execute();

    return new EmptyResponseDto();
  }

  async deleteMembers(
    id: number,
    modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<DeleteResponseDto> {
    const { ids } = modifyProjectMemberDto;

    await this.projectsRepository.findOneById(id);

    await this.usersRepository.checkIfUserExists(ids);

    await this.usersRepository
      .createQueryBuilder()
      .relation(Project, "members")
      .of(id)
      .remove(ids);

    return new DeleteResponseDto(ids);
  }

  async getTeams(
    id: number,
    searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<Team>> {
    const {
      search,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = searchFilterDto || {};

    await this.projectsRepository.findOneById(id);

    const query = this.teamsRepository
      .createQueryBuilder("team")
      .innerJoin("team.projects", "project", `project.id = :projectId`, {
        projectId: id,
      });

    if (search) {
      query.andWhere(`team.name ILIKE :teamName`, {
        teamName: `%${search}%`,
      });
    }

    const [teams, total] = await query
      .orderBy("team.id")
      .skip(getPaginationOffset(page, pageSize))
      .take(pageSize)
      .getManyAndCount();

    return new PaginationResponseDto(page, pageSize, total, teams);
  }

  async addTeams(
    id: number,
    modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<EmptyResponseDto> {
    const { ids } = modifyProjectMemberDto;

    await this.projectsRepository.findOneById(id);

    await this.teamsRepository.checkIfTeamsExist(ids);

    const [tableName, sourceCol, targetCol] =
      this.projectsRepository.getJunctionEntityNames("teams");

    await this.projectsRepository
      .createQueryBuilder()
      .insert()
      .into(tableName)
      .values(
        ids.map((teamId) => ({
          [sourceCol]: id,
          [targetCol]: teamId,
        })),
      )
      .orIgnore()
      .execute();

    return new EmptyResponseDto();
  }

  async deleteTeams(
    id: number,
    modifyProjectMemberDto: ModifyProjectMembersDto,
  ): Promise<DeleteResponseDto> {
    const { ids } = modifyProjectMemberDto;

    await this.projectsRepository.findOneById(id);

    await this.teamsRepository.checkIfTeamsExist(ids);

    await this.teamsRepository
      .createQueryBuilder()
      .relation(Project, "teams")
      .of(id)
      .remove(ids);

    return new DeleteResponseDto(ids);
  }
}
