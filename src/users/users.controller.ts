import { Controller, Get, Query, Version } from "@nestjs/common";
import { ApiStandardResponse } from "src/common/decorators/api-standard-response.decorator";
import { PaginationResponseDto } from "src/common/dto/pagination-response.dto";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { GetUser } from "./get-user.decorator";
import { User } from "./user.entity";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @ApiStandardResponse(User)
  @Version("1")
  @Get("me")
  getCurrentUser(@GetUser() user: User): User {
    return user;
  }

  @ApiStandardResponse(User, { isPaginated: true })
  @Version("1")
  @Get()
  getUsers(
    @Query() searchFilterDto: SearchFilterDto,
  ): Promise<PaginationResponseDto<User>> {
    return this.usersService.getUsers(searchFilterDto);
  }
}
