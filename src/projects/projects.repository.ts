import { Injectable, NotFoundException } from "@nestjs/common";
import { User } from "src/users/user.entity";
import { validateStartAndEndAt } from "src/utils/date";
import { DataSource, Repository } from "typeorm";
import { CreateProjectDto } from "./dto/create-project.dto";
import { FilterProjectDto } from "./dto/filter-project.dto";
import { Project } from "./project.entity";

@Injectable()
export class ProjectsRepository extends Repository<Project> {
  constructor(private dataSource: DataSource) {
    super(Project, dataSource.createEntityManager());
  }

  getJunctionEntityNames(
    relation: "members" | "teams",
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

  async createProject(createProjectDto: CreateProjectDto, user: User) {
    const {
      name,
      startAt,
      endAt,
      memberIds = [],
      teamIds = [],
    } = createProjectDto;

    validateStartAndEndAt(startAt, endAt);

    const project = this.create({
      name,
      startAt,
      endAt,
      members: memberIds?.length > 0 ? memberIds?.map((id) => ({ id })) : [],
      teams: teamIds.length > 0 ? teamIds.map((id) => ({ id })) : [],
      createdBy: user,
    });

    const newProject = await this.save(project);

    return newProject;
  }

  async findOneById(id: number, relations: string[] = []): Promise<Project> {
    const project = await this.findOne({ where: { id }, relations });

    if (!project) {
      throw new NotFoundException(`Project with id: ${id} does not exist.`);
    }

    return project;
  }

  async getProjects(filterProjectDto?: FilterProjectDto) {
    const { name, startAt, endAt, memberIds, teamIds } = filterProjectDto ?? {};

    const query = this.createQueryBuilder("project");

    query.leftJoinAndSelect("project.members", "members");
    query.leftJoinAndSelect("project.teams", "teams");

    if (name?.trim()) {
      query.andWhere(`project.name ILIKE :name`, { name: `%${name}%` });
    }

    if (startAt) {
      query.andWhere(`project.start_at >= :startAt`, { startAt });
    }

    if (endAt) {
      query.andWhere(`project.end_at <= :endAt`, { endAt });
    }

    if (memberIds?.length) {
      query
        .innerJoin("project.members", "filteredMember")
        .andWhere(`filteredMember.id IN (:...memberIds)`, { memberIds });
    }

    if (teamIds?.length) {
      query
        .innerJoin("project.teams", "filteredTeam")
        .andWhere(`filteredTeam.id IN (:...teamIds)`, { teamIds });
    }

    return query.orderBy("project.id", "ASC").getMany();
  }
}
