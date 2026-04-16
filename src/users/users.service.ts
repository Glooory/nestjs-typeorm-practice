import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EmptyResponseDto } from "src/common/dto/empty-response.dto";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { DataSource } from "typeorm";
import { BatchUpdateUsersDto } from "./dto/batch-update-users.dto";
import { CreateUserDto } from "./dto/create-user.dto";
import { UserRole } from "./user-role.enum";
import { User } from "./user.entity";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  constructor(
    private usersRepository: UsersRepository,
    private dataSource: DataSource,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    return this.usersRepository.createUser(createUserDto);
  }

  async findOneByEmail(email: string): Promise<User> {
    return this.usersRepository.findOneByEmail(email);
  }

  async getUsers(
    searchFilterDto: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.usersRepository.getUsers(searchFilterDto);
  }

  async batchUpdateUsers(
    batchUpdateUsersDto: BatchUpdateUsersDto,
  ): Promise<EmptyResponseDto> {
    const { ids, role } = batchUpdateUsersDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    await queryRunner.startTransaction();
    try {
      const repo = queryRunner.manager.getRepository(User);

      const lockedUsers = await repo
        .createQueryBuilder("user")
        .where("user.role = :adminRole", { adminRole: UserRole.ADMIN })
        .orWhere("user.id IN (:...ids)", { ids })
        .orderBy("user.id", "ASC")
        .setLock("pessimistic_write")
        .getMany();

      const targetUsers = lockedUsers.filter((user) => ids.includes(user.id));

      const foundIds = new Set(targetUsers.map((user) => user.id));
      const missingIds = ids.filter((id) => !foundIds.has(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `User(s) with id: ${missingIds.join(", ")} not found.`,
        );
      }

      if (role === UserRole.USER) {
        const currentAdmins = lockedUsers.filter(
          (user) => user.role === UserRole.ADMIN,
        );
        const remainingAdmins = currentAdmins.filter(
          (user) => !ids.includes(user.id),
        ).length;

        if (remainingAdmins < 1) {
          throw new BadRequestException("Must keep one ADMIN user.");
        }
      }

      await queryRunner.manager.update(User, ids, { role });

      await queryRunner.commitTransaction();
    } catch (e) {
      await queryRunner.rollbackTransaction();
      throw e;
    } finally {
      await queryRunner.release();
    }

    return new EmptyResponseDto();
  }
}
