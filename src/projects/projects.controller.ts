import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Version,
} from "@nestjs/common";
import { NotEmptyPipe } from "src/pipes/not-empty.pipe";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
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

  @Version("1")
  @Patch("/:id")
  async updateProject(
    @Param("id", ParseIntPipe) id: number,
    @Body(NotEmptyPipe) updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.updateProject(id, updateProjectDto);
  }
}
