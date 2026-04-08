import { Injectable, NotFoundException } from "@nestjs/common";
import { User } from "src/users/user.entity";
import { validateStartAndEndAt } from "src/utils/date";
import { DataSource, Repository } from "typeorm";
import { CreateProjectDto } from "./dto/create-project.dto";
import { Project } from "./project.entity";

@Injectable()
export class ProjectsRepository extends Repository<Project> {
  constructor(private dataSource: DataSource) {
    super(Project, dataSource.createEntityManager());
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
}
