import { Injectable, NotFoundException } from "@nestjs/common";
import { partition } from "lodash";
import { DeleteResponseDto } from "src/common/dto/delete-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import {
  DEFAULT_PAGINATION_PAGE,
  DEFAULT_PAGINATION_PAGE_SIZE,
} from "src/constants/pagination";
import { User } from "src/users/user.entity";
import { UsersRepository } from "src/users/users.repository";
import { getPaginationOffset } from "src/utils";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { ModifyTeamUsersDto } from "./dto/modify-team-users.dto";
import { Team } from "./team.entity";
import { TeamsRepository } from "./teams.repository";

@Injectable()
export class TeamsService {
  constructor(
    private teamsRepository: TeamsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async createTeam(createTeamDto: CreateTeamDto): Promise<Team> {
    const { name } = createTeamDto;
    const team = await this.teamsRepository.save(
      this.teamsRepository.create({ name }),
    );

    return team;
  }

  async getTeams(
    filterTeamDto: FilterTeamDto,
  ): Promise<PaginationResponseDto<Team>> {
    return this.teamsRepository.getTeams(filterTeamDto);
  }

  async getTeam(id: number, relations: string[] = []): Promise<Team> {
    const team = await this.teamsRepository.findOne({
      where: { id },
      relations,
    });

    if (!team) {
      throw new NotFoundException(`Team with id: ${id} not found.`);
    }

    return team;
  }

  async deleteTeam(id: number): Promise<DeleteResponseDto> {
    await this.teamsRepository.delete(id);

    return new DeleteResponseDto(id);
  }

  async getTeamUsers(
    id: number,
    searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    const {
      search,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = searchFilterDto || {};

    await this.getTeam(id);

    const query = this.usersRepository
      .createQueryBuilder("user")
      .innerJoin("user.teams", "team", `team.id = :teamId`, { teamId: id });

    if (search) {
      query.andWhere(`user.username ILIKE :search`, { search: `%${search}%` });
    }

    const [users, total] = await query
      .orderBy("user.id", "ASC")
      .skip(getPaginationOffset(page, pageSize))
      .take(pageSize)
      .getManyAndCount();

    return new PaginationResponseDto(page, pageSize, total, users);
  }

  async addTeamUsers(
    id: number,
    addTeamUsersDto: ModifyTeamUsersDto,
  ): Promise<Team> {
    const team = await this.getTeam(id, ["users"]);
    const newUserIds = Array.from(
      new Set([
        ...team.users.map((user) => user.id),
        ...addTeamUsersDto.userIds,
      ]),
    );

    const newTeam = await this.teamsRepository.save({
      ...team,
      users: newUserIds.map((id) => ({ id })),
    });

    return newTeam;
  }

  async deleteTeamUsers(
    id: number,
    modifyTeamUsersDto: ModifyTeamUsersDto,
  ): Promise<DeleteResponseDto> {
    const team = await this.getTeam(id, ["users"]);

    const [userIdToDelete, noneExistUserId] = partition(
      modifyTeamUsersDto.userIds,
      (userId) => team.users.some((user) => user.id === userId),
    );

    if (!team.users.length || !!noneExistUserId.length) {
      throw new NotFoundException();
    }

    const newUsers = team.users.filter(
      (user) => !userIdToDelete.includes(user.id),
    );

    await this.teamsRepository.save({
      ...team,
      users: newUsers,
    });

    return new DeleteResponseDto(id);
  }
}
