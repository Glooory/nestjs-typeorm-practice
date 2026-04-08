import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Team } from "./team.entity";
import { TeamsController } from "./teams.controller";
import { TeamsRepository } from "./teams.repository";
import { TeamsService } from "./teams.service";

@Module({
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  imports: [TypeOrmModule.forFeature([Team])],
  exports: [TeamsRepository],
})
export class TeamsModule {}
