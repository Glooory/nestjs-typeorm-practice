import { Faker } from "@faker-js/faker";
import { Task } from "src/tasks/task.entity";
import { setSeederFactory } from "typeorm-extension";

export default setSeederFactory(Task, (faker: Faker) => {
  const task = new Task();

  task.title = faker.company.catchPhrase();
  task.content = task.title;
  task.status = faker.helpers.arrayElement([1, 2, 3]);

  return task;
});
