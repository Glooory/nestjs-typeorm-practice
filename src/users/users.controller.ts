import { Controller, Get, UseGuards, Version } from "@nestjs/common";
import { JwtAuthGuard } from "src/auth/jwt-auth.guard";
import { GetUser } from "./get-user.decorator";
import { User } from "./user.entity";

@Controller("users")
export class UsersController {
  @Version("1")
  @UseGuards(JwtAuthGuard)
  @Get("me")
  getCurrentUser(@GetUser() user: User): User {
    return user;
  }
}
