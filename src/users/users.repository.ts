import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import {
  DEFAULT_PAGINATION_PAGE,
  DEFAULT_PAGINATION_PAGE_SIZE,
} from "src/constants/pagination";
import { Brackets, DataSource, In, Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { User } from "./user.entity";

@Injectable()
export class UsersRepository extends Repository<User> {
  constructor(private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  async createUser(createUserDto: CreateUserDto) {
    const { email, username, password } = createUserDto;

    const exists = await this.findOne({ where: { email } });
    if (exists) {
      throw new BadRequestException(`User with email ${email} already exists.`);
    }

    const user = this.create({ email, username, password });

    try {
      await this.save(user);
      return user;
    } catch (e) {
      Logger.error(e);
      throw new InternalServerErrorException();
    }
  }

  async findOneByEmail(email: string): Promise<User> {
    const user = await this.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found.`);
    }
    return user;
  }

  async checkIfUserExists(
    ids: number[],
    throwExceptionWhenNotFound = true,
  ): Promise<[Array<number>, Array<number>]> {
    if (ids.length < 1) return [[], []];

    const existingUsers = await this.findBy({ id: In(ids) });
    const existingUserIds = existingUsers.map((user) => user.id);
    const missingIds = ids.filter((id) => !existingUserIds.includes(id));

    if (missingIds.length > 0 && throwExceptionWhenNotFound) {
      throw new NotFoundException(
        `Users with id: ${missingIds.join(", ")} not exist.`,
      );
    }

    return [existingUserIds, missingIds];
  }

  async getUsers(
    searchFilterDto?: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    const {
      search,
      page = DEFAULT_PAGINATION_PAGE,
      pageSize = DEFAULT_PAGINATION_PAGE_SIZE,
    } = searchFilterDto || {};

    const query = this.createQueryBuilder("user");

    if (search) {
      query.andWhere(
        new Brackets((query) => {
          query
            .andWhere(`user.username ILIKE :username`, {
              username: `%${search}%`,
            })
            .orWhere(`user.email ILIKE :email`, { email: `%${search}%` });
        }),
      );
    }

    const [users, total] = await query
      .orderBy("user.id")
      .offset((page - 1) * pageSize)
      .limit(pageSize)
      .getManyAndCount();

    return new PaginationResponseDto<User>(page, pageSize, total, users);
  }
}
