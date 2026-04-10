import { Faker, SexType } from "@faker-js/faker";
import { User } from "src/users/user.entity";
import { setSeederFactory } from "typeorm-extension";

export const SEED_USER_PASSWORD = "Pass1234";

export default setSeederFactory(User, (faker: Faker) => {
  const user = new User();

  const sex: SexType = faker.person.sex() as SexType;
  const firstName = faker.person.firstName(sex);
  const lastName = faker.person.lastName(sex);
  user.username = `${firstName} ${lastName}`;
  user.email = faker.internet.email({ firstName, lastName });
  user.password = SEED_USER_PASSWORD;

  return user;
});
