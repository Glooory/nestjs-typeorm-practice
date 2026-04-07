import { Body, Controller, Get, Post, Version } from "@nestjs/common";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateProjectDto } from "./dto/create-project.dto";
import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Version("1")
  @Post()
  async createProject(
    @Body() createProjectDto: CreateProjectDto,
    @GetUser() user: User,
  ) {
    return this.projectsService.createProject(createProjectDto, user);
  }

  @Version("1")
  @Get()
  getProjects() {
    return this.projectsService.getProjects();
  }
}
