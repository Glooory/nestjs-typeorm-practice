import { Injectable } from "@nestjs/common";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { CreateUserDto } from "./dto/create-user.dto";
import { User } from "./user.entity";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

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
}
