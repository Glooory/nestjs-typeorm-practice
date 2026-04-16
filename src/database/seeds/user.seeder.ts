import { UserRole } from "src/users/user-role.enum";
import { User } from "src/users/user.entity";
import { DataSource } from "typeorm";
import { Seeder, SeederFactoryManager } from "typeorm-extension";

export default class UserSeeder implements Seeder {
  track = false;

  async run(
    dataSource: DataSource,
    factoryManager: SeederFactoryManager,
  ): Promise<User[]> {
    const userFactory = factoryManager.get(User);
    const usersRepository = dataSource.getRepository(User);

    const users: User[] = [];

    const testUser = await userFactory.make();
    testUser.username = "testuser";
    testUser.email = "testuser@example.com";
    testUser.role = UserRole.ADMIN;
    users.push(testUser);

    for (let i = 0; i < 20; i++) {
      const user = await userFactory.make();
      const [name, domain] = user.email.split("@");
      user.email = `${name}${i}@${domain}`;

      users.push(user);
    }

    return usersRepository.save(users);
  }
}
