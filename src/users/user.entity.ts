import { ApiHideProperty } from "@nestjs/swagger";
import * as bcrypt from "bcrypt";
import { Exclude } from "class-transformer";
import {
  BeforeInsert,
  Column,
  Entity,
  ManyToMany,
  type Relation,
} from "typeorm";
import { Project } from "../../src/projects/project.entity";
import { Team } from "../../src/teams/team.entity";
import { BaseEntity } from "./../utils/entities/base.entity";

@Entity("users")
export class User extends BaseEntity {
  @Column({
    unique: true,
  })
  email: string;

  @Column()
  username: string;

  @Column()
  @Exclude({
    toPlainOnly: true,
  })
  @ApiHideProperty()
  password: string;

  @ApiHideProperty()
  @ManyToMany(() => Team, (team) => team.users, { eager: false })
  teams: Relation<Team[]>;

  @ApiHideProperty()
  @ManyToMany(() => Project, (project) => project.members, { eager: false })
  projects: Relation<Project[]>;

  @BeforeInsert()
  async beforeInsert() {
    const salt = await bcrypt.genSalt();
    this.password = await bcrypt.hash(this.password, salt);
  }
}
