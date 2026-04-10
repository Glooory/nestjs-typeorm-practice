import { Faker } from "@faker-js/faker";
import { Team } from "src/teams/team.entity";
import { setSeederFactory } from "typeorm-extension";

export default setSeederFactory(Team, (faker: Faker) => {
  const team = new Team();

  team.name = faker.person.jobArea();

  return team;
});
