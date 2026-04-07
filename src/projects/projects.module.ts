import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Project } from "./project.entity";
import { ProjectsController } from "./projects.controller";
import { ProjectsRepository } from "./projects.repository";
import { ProjectsService } from "./projects.service";

@Module({
  controllers: [ProjectsController],
  imports: [TypeOrmModule.forFeature([Project])],
  providers: [ProjectsService, ProjectsRepository],
})
export class ProjectsModule {}
