import { Injectable } from "@nestjs/common";
import { PaginationResponseDto } from "src/utils/dto/pagination-response.dto";
import { SearchFilterDto } from "src/utils/dto/search-filter.dto";
import { Brackets } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { User } from "./user.entity";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  async createUser(createUserDto: CreateUserDto) {
    return this.usersRepository.createUser(createUserDto);
  }

  async findOneByEmail(email: string) {
    return this.usersRepository.findOneByEmail(email);
  }

  async getUsers(
    searchFilterDto: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    const { search: _search, page = 1, pageSize = 10 } = searchFilterDto;
    const search = _search?.trim();

    const query = this.usersRepository.createQueryBuilder("user");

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
