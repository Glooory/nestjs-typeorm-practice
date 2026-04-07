import { Injectable } from "@nestjs/common";
import { User } from "src/users/user.entity";
import { CreateProjectDto } from "./dto/create-project.dto";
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
}
