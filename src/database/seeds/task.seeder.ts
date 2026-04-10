import { faker } from "@faker-js/faker";
import { Task } from "src/tasks/task.entity";
import { User } from "src/users/user.entity";
import { DataSource } from "typeorm";
import { Seeder, SeederFactoryManager } from "typeorm-extension";

export default class TaskSeeder implements Seeder {
  track = false;

  async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<Task[]> {
    const taskFactory = factoryManager.get(Task);
    const usersRepository = dataSource.getRepository(User);
    const tasksRepository = dataSource.getRepository(Task);

    const users = await usersRepository.find();

    if (users.length === 0) {
      throw new Error(
        "TaskSeeder requires users to exist before tasks are seeded.",
      );
    }

    const tasks: Task[] = [];

    for (let i = 0; i < 50; i++) {
      const task = await taskFactory.make();
      task.user = faker.helpers.arrayElement(users);
      tasks.push(task);
    }

    await tasksRepository.save(tasks);

    return tasks;
  }
}
