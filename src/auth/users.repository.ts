import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { DataSource, Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { User } from "./user.entity";

@Injectable()
export class UsersRepository extends Repository<User> {
  constructor(private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  async createUser(createUserDto: CreateUserDto) {
    const { email, username, password } = createUserDto;

    const user = this.create({ email, username, password });

    try {
      await this.save(user);
      return user;
    } catch (e) {
      Logger.error(e);
      throw new InternalServerErrorException();
    }
  }
}
