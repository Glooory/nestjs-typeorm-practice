import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource, In, Repository } from "typeorm";
import { Team } from "./team.entity";

@Injectable()
export class TeamsRepository extends Repository<Team> {
  constructor(private dataSource: DataSource) {
    super(Team, dataSource.createEntityManager());
  }

  async checkIfTeamsExist(
    ids: number[],
    throwNotFoundException = true,
  ): Promise<[Array<number>, Array<number>]> {
    if (ids.length < 1) return [[], []];
    const existingTeams = await this.findBy({ id: In(ids) });
    const existingTeamIds = existingTeams.map((team) => team.id);
    const missingTeams = ids.filter((id) => !existingTeamIds.includes(id));

    if (missingTeams.length > 0 && throwNotFoundException) {
      throw new NotFoundException(
        `Teams with id: ${missingTeams.join(", ")} not found.`,
      );
    }

    return [existingTeamIds, missingTeams];
  }
}
