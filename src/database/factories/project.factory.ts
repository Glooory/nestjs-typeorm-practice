import { Faker } from "@faker-js/faker";
import { Project } from "src/projects/project.entity";
import { setSeederFactory } from "typeorm-extension";

export default setSeederFactory(Project, (faker: Faker) => {
  const project = new Project();

  project.name = faker.company.name();
  [project.startAt, project.endAt] = faker.date.betweens({
    from: "2000-01-01T00:00:00.000Z",
    to: "2040-01-01T00:00:00.000Z",
    count: 2,
  });

  return project;
});
