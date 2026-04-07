import { Injectable } from "@nestjs/common";
import { User } from "src/users/user.entity";
import { validateStartAndEndAt } from "src/utils/date";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project } from "./project.entity";
import { ProjectsRepository } from "./projects.repository";

@Injectable()
export class ProjectsService {
  constructor(private projectsRepository: ProjectsRepository) {}

  async getProjects(): Promise<Project[]> {
    return this.projectsRepository.find();
  }

  async createProject(createProjectDto: CreateProjectDto, user: User) {
    return this.projectsRepository.createProject(createProjectDto, user);
  }

  async updateProject(id: number, updateProjectDto: UpdateProjectDto) {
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
}
