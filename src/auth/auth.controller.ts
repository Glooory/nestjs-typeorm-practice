import { Body, Controller, Post, UseGuards, Version } from "@nestjs/common";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { AuthService } from "./auth.service";
import { LocalAuthGuard } from "./local-auth.guard";
import { SkipJwtAuth } from "./skip-jwt-auth.decorator";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Version("1")
  @SkipJwtAuth()
  @UseGuards(LocalAuthGuard)
  @Post("/signin")
  singIn(@GetUser() user: User) {
    return this.authService.signIn(user);
  }

  @Version("1")
  @SkipJwtAuth()
  @Post("/signup")
  signUp(@Body() createUserDto: CreateUserDto) {
    return this.authService.signUp(createUserDto);
  }
}
