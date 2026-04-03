import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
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
}
