import { Controller, Get, Version } from "@nestjs/common";
import { GetUser } from "./get-user.decorator";
import { User } from "./user.entity";

@Controller("users")
export class UsersController {
  @Version("1")
  @Get("me")
  getCurrentUser(@GetUser() user: User): User {
    return user;
  }
}
