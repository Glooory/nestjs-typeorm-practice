import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { partition } from "lodash";
import { Repository } from "typeorm";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { ModifyTeamUsersDto } from "./dto/modify-team-users.dto";
import { Team } from "./team.entity";

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team) private teamsRepository: Repository<Team>,
  ) {}

  async createTeam(createTeamDto: CreateTeamDto) {
    const { name } = createTeamDto;
    const team = await this.teamsRepository.save(
      this.teamsRepository.create({ name }),
    );

    return team;
  }

  async getTeams(filterTeamDto: FilterTeamDto): Promise<Team[]> {
    const name = (filterTeamDto?.name || "").trim();

    const query = this.teamsRepository.createQueryBuilder("team");
    if (name) {
      query.andWhere(`team.name ILIKE :name`, { name: `%${name}%` });
    }

    const teams = await query.getMany();
    return teams;
  }

  async getTeam(id: number, relations: string[] = []): Promise<Team> {
    const team = await this.teamsRepository.findOne({
      where: { id },
      relations,
    });
    if (!team) {
      throw new NotFoundException();
    }

    return team;
  }

  async getTeamUsers(id: number) {
    return this.getTeam(id, ["users"]);
  }

  async addTeamUsers(id: number, addTeamUsersDto: ModifyTeamUsersDto) {
    const team = await this.getTeam(id, ["users"]);
    const newUserIds = Array.from(
      new Set([...team.users.map((user) => user.id), ...addTeamUsersDto.users]),
    );

    const newTeam = await this.teamsRepository.save({
      ...team,
      users: newUserIds.map((id) => ({ id })),
    });

    return newTeam;
  }

  async deleteTeamUsers(id: number, modifyTeamUsersDto: ModifyTeamUsersDto) {
    const team = await this.getTeam(id, ["users"]);

    const [userIdToDelete, noneExistUserId] = partition(
      modifyTeamUsersDto.users,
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
  }
}
