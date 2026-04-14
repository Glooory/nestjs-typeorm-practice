import { Injectable, NotFoundException } from "@nestjs/common";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import {
  DEFAULT_PAGINATION_PAGE,
  DEFAULT_PAGINATION_PAGE_SIZE,
} from "src/constants/pagination";
import { getPaginationOffset } from "src/utils";
import { DataSource, In, Repository } from "typeorm";
import { FilterTeamDto } from "./dto/filter-team.dto";
import { Team } from "./team.entity";

@Injectable()
export class TeamsRepository extends Repository<Team> {
  constructor(private dataSource: DataSource) {
    super(Team, dataSource.createEntityManager());
  }

  getJunctionEntityNames(
    relation: "users",
  ): [tableName: string, sourceCol: string, targetCol: string] {
    const relationMetadata =
      this.metadata.findRelationWithPropertyPath(relation);
    const tableName = relationMetadata?.junctionEntityMetadata?.tableName || "";

    const sourceCol =
      relationMetadata?.junctionEntityMetadata?.columns[0].propertyName || "";
    const targetCol =
      relationMetadata?.junctionEntityMetadata?.columns[1].propertyName || "";

    return [tableName, sourceCol, targetCol];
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

  async getTeams(
    filterTeamDto?: FilterTeamDto,
  ): Promise<PaginationResponseDto<Team>> {
    const {
      search,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = filterTeamDto || {};

    const query = this.createQueryBuilder("team");
    if (search) {
      query.andWhere(`team.name ILIKE :name`, { name: `%${search}%` });
    }

    const [teams, total] = await query
      .orderBy("team.id")
      .offset(getPaginationOffset(page, pageSize))
      .limit(pageSize)
      .getManyAndCount();

    return new PaginationResponseDto(page, pageSize, total, teams);
  }
}
