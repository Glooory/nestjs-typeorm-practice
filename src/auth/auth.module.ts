import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { UsersModule } from "src/users/users.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./jwt.strategy";
import { LocalStrategy } from "./local.strategy";

@Module({
  controllers: [AuthController],
  providers: [ConfigService, AuthService, LocalStrategy, JwtStrategy],
  imports: [
    ConfigModule,
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService) => {
        return {
          secret: configService.get("JWT_SECRET"),
          signOptions: { expiresIn: "3d" },
        };
      },
    }),
  ],
  exports: [AuthService],
})
export class AuthModule {}
