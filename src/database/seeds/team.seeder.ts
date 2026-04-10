import { faker } from "@faker-js/faker";
import { Team } from "src/teams/team.entity";
import { User } from "src/users/user.entity";
import { DataSource } from "typeorm";
import { Seeder, SeederFactoryManager } from "typeorm-extension";

export default class TeamSeeder implements Seeder {
  track = false;

  async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<Team[]> {
    const teamFactory = factoryManager.get(Team);

    const usersRepository = dataSource.getRepository(User);
    const teamsRepository = dataSource.getRepository(Team);

    const users = await usersRepository.find();

    if (users.length === 0) {
      throw new Error(
        "TeamSeeder requires users to exist before teams are seeded.",
      );
    }

    const teams: Team[] = [];

    for (let i = 0; i < 10; i++) {
      const team = await teamFactory.make();
      team.name = `${team.name}_${i + 1}`;
      team.users = faker.helpers.arrayElements(users, {
        min: 0,
        max: Math.min(5, users.length),
      });
      teams.push(team);
    }

    await teamsRepository.save(teams);

    return teams;
  }
}
