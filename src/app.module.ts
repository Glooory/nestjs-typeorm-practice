import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { LoggerModule } from "nestjs-pino";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AuthModule } from "./auth/auth.module";
import { IConfigService, validateConfig } from "./config.schema";
import { getEnvFilePath } from "./config/environment";
import { createTypeOrmOptions } from "./database/typeorm.config";
import { createPinoLoggerOptions } from "./logging/pino-logger.config";
import { ProjectsModule } from "./projects/projects.module";
import { TasksModule } from "./tasks/tasks.module";
import { TeamsModule } from "./teams/teams.module";
import { UsersModule } from "./users/users.module";
import { RoleGuard } from "./users/role.guard";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: getEnvFilePath(),
      validate: validateConfig,
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: IConfigService) => ({
        pinoHttp: createPinoLoggerOptions(configService.getOrThrow("STAGE")),
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: IConfigService) =>
        createTypeOrmOptions({
          POSTGRES_HOST: configService.getOrThrow("POSTGRES_HOST"),
          POSTGRES_PORT: configService.getOrThrow("POSTGRES_PORT"),
          POSTGRES_DB: configService.getOrThrow("POSTGRES_DB"),
          POSTGRES_USER: configService.getOrThrow("POSTGRES_USER"),
          POSTGRES_PASSWORD: configService.getOrThrow("POSTGRES_PASSWORD"),
        }),
    }),
    AuthModule,
    UsersModule,
    TasksModule,
    TeamsModule,
    ProjectsModule,
  ],
  controllers: [AppController],
  providers: [AppService, RoleGuard],
})
export class AppModule {}
