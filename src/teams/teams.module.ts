import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "src/users/users.module";
import { Team } from "./team.entity";
import { TeamsController } from "./teams.controller";
import { TeamsRepository } from "./teams.repository";
import { TeamsService } from "./teams.service";

@Module({
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  imports: [TypeOrmModule.forFeature([Team]), UsersModule],
  exports: [TeamsRepository],
})
export class TeamsModule {}
