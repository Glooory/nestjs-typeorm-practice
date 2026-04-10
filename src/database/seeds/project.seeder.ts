import { faker } from "@faker-js/faker";
import { Project } from "src/projects/project.entity";
import { Team } from "src/teams/team.entity";
import { User } from "src/users/user.entity";
import { DataSource } from "typeorm";
import { Seeder, SeederFactoryManager } from "typeorm-extension";

export default class ProjectSeeder implements Seeder {
  track = false;

  async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<Project[]> {
    const projectFactory = factoryManager.get(Project);

    const usersRepository = dataSource.getRepository(User);
    const teamsRepository = dataSource.getRepository(Team);
    const projectsRepository = dataSource.getRepository(Project);

    const users = await usersRepository.find();
    const teams = await teamsRepository.find();

    if (users.length === 0) {
      throw new Error(
        "ProjectSeeder requires users to exist before projects are seeded.",
      );
    }

    if (teams.length === 0) {
      throw new Error(
        "ProjectSeeder requires users to exist before projects are seeded.",
      );
    }

    const projects: Project[] = [];
    for (let i = 0; i < 30; i++) {
      const project = await projectFactory.make();
      project.members = faker.helpers.arrayElements(users, {
        min: 1,
        max: Math.min(5, users.length),
      });
      project.teams = faker.helpers.arrayElements(teams, {
        min: 0,
        max: Math.min(3, teams.length),
      });

      projects.push(project);
    }

    await projectsRepository.save(projects);

    return projects;
  }
}
