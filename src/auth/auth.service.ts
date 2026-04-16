import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { User } from "src/users/user.entity";
import { UsersService } from "src/users/users.service";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { AuthCredentialsDto } from "./dto/auth-credentials.dto";
import { JwtPayload } from "./dto/jwt-payload.interface";
import { SignInResponseDto } from "./dto/sign-in-response.dto";

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signUp(createUserDto: CreateUserDto) {
    return this.usersService.createUser(createUserDto);
  }

  async signIn(user: User): Promise<SignInResponseDto> {
    if (user) {
      const { email, username } = user;
      const payload: JwtPayload = { email, username };

      return {
        accessToken: await this.jwtService.sign(payload),
      };
    } else {
      throw new UnauthorizedException("Please check your login credentials.");
    }
  }

  async validateUser(
    authCredentialDto: AuthCredentialsDto,
  ): Promise<User | null> {
    const { email, password } = authCredentialDto;

    const user = await this.findOneByEmail(email);

    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    } else {
      return null;
    }
  }

  async findOneByEmail(email: string): Promise<User> {
    try {
      const user = await this.usersService.findOneByEmail(email);
      return user;
    } catch (e) {
      if (e instanceof NotFoundException) {
        throw new UnauthorizedException();
      }
      throw e;
    }
  }
}
