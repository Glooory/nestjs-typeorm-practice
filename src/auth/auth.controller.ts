import { Body, Controller, Post, UseGuards, Version } from "@nestjs/common";
import { ApiStandardResponse } from "src/common/decorators/api-standard-response.decorator";
import { GetUser } from "src/users/get-user.decorator";
import { User } from "src/users/user.entity";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { AuthService } from "./auth.service";
import { SignInResponseDto } from "./dto/sign-in-response.dto";
import { LocalAuthGuard } from "./local-auth.guard";
import { SkipJwtAuth } from "./skip-jwt-auth.decorator";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @ApiStandardResponse(SignInResponseDto, { status: 201 })
  @Version("1")
  @SkipJwtAuth()
  @UseGuards(LocalAuthGuard)
  @Post("/signin")
  singIn(@GetUser() user: User): Promise<SignInResponseDto> {
    return this.authService.signIn(user);
  }

  @ApiStandardResponse(User, { status: 201 })
  @Version("1")
  @SkipJwtAuth()
  @Post("/signup")
  signUp(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.authService.signUp(createUserDto);
  }
}
