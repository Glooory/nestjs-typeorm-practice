import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AddTeamUsersDto } from "./dto/add-team-users.dto";
import { CreateTeamDto } from "./dto/create-team.dto";
import { FilterTeamDto } from "./dto/filter-team.dto";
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

  async addUsersToTeam(id: number, addTeamUsersDto: AddTeamUsersDto) {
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

  async getTeamUsers(id: number) {
    return this.getTeam(id, ["users"]);
  }
}
