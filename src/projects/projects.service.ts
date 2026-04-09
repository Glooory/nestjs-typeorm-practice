import { Injectable } from "@nestjs/common";
import { TeamsRepository } from "src/teams/teams.repository";
import { User } from "src/users/user.entity";
import { UsersRepository } from "src/users/users.repository";
import { validateStartAndEndAt } from "src/utils/date";
import { CreateProjectDto } from "./dto/create-project.dto";
import { FilterProjectDto } from "./dto/filter-project.dto";
import { ModifyProjectMembersDto } from "./dto/modify-project-members.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project } from "./project.entity";
import { ProjectsRepository } from "./projects.repository";

@Injectable()
export class ProjectsService {
  constructor(
    private projectsRepository: ProjectsRepository,
    private usersRepository: UsersRepository,
    private teamsRepository: TeamsRepository,
  ) {}

  async getProjects(filterProjectDto: FilterProjectDto): Promise<Project[]> {
    return this.projectsRepository.getProjects(filterProjectDto);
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

  async getMembers(id: number): Promise<User[]> {
    const project = await this.projectsRepository.findOneById(id, ["members"]);
    return project.members;
  }

  async addMembers(
    id: number,
    modifyProjectMembersDto: ModifyProjectMembersDto,
  ) {
    const { ids } = modifyProjectMembersDto;

    const project = await this.projectsRepository.findOneById(id, ["members"]);

    await this.usersRepository.checkIfUserExists(ids);

    const userIds = Array.from(
      new Set([...project.members.map((m) => m.id), ...ids]),
    );

    await this.projectsRepository.save({
      ...project,
      members: userIds.map((id) => ({ id })),
    });
  }

  async deleteMembers(
    id: number,
    modifyProjectMemberDto: ModifyProjectMembersDto,
  ) {
    const { ids } = modifyProjectMemberDto;

    const project = await this.projectsRepository.findOneById(id, ["members"]);
    const existingUserIds = project.members.map((m) => m.id);

    await this.usersRepository.checkIfUserExists(ids);

    const newUserIds = existingUserIds.filter((id) => !ids.includes(id));

    await this.projectsRepository.save({
      ...project,
      members: newUserIds.map((id) => ({ id })),
    });
  }

  async getTeams(id: number) {
    const project = await this.projectsRepository.findOneById(id, ["teams"]);
    return project.teams;
  }

  async addTeams(id: number, modifyProjectMemberDto: ModifyProjectMembersDto) {
    const { ids } = modifyProjectMemberDto;

    const project = await this.projectsRepository.findOneById(id, ["teams"]);
    const existingTeamIds = project.teams.map((team) => team.id);

    await this.teamsRepository.checkIfTeamsExist(ids);

    const newTeamIds = Array.from(new Set([...existingTeamIds, ...ids]));

    await this.projectsRepository.save({
      ...project,
      teams: newTeamIds.map((id) => ({ id })),
    });
  }

  async deleteTeams(
    id: number,
    modifyProjectMemberDto: ModifyProjectMembersDto,
  ) {
    const { ids } = modifyProjectMemberDto;

    const project = await this.projectsRepository.findOneById(id, ["teams"]);
    const existingTeamIds = project.teams.map((team) => team.id);

    await this.teamsRepository.checkIfTeamsExist(ids);

    const newTeamIds = existingTeamIds.filter((id) => !ids.includes(id));

    await this.projectsRepository.save({
      ...project,
      teams: newTeamIds.map((id) => ({ id })),
    });
  }
}
