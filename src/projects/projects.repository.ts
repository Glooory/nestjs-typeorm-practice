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
    const { name, startAt, endAt, members = [], teams = [] } = createProjectDto;

    validateStartAndEndAt(startAt, endAt);

    const project = this.create({
      name,
      startAt,
      endAt,
      members: members?.length > 0 ? members?.map((id) => ({ id })) : [],
      teams: teams.length > 0 ? teams.map((id) => ({ id })) : [],
      createdBy: user,
    });

    const newProject = await this.save(project);

    return newProject;
  }

  async findOneById(id: number): Promise<Project> {
    const project = await this.findOne({ where: { id } });

    if (!project) {
      throw new NotFoundException();
    }

    return project;
  }
}
