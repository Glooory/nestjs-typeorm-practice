import { ApiHideProperty } from "@nestjs/swagger";
import { Column, Entity, JoinTable, ManyToMany, type Relation } from "typeorm";
import { Project } from "../../src/projects/project.entity";
import { User } from "../../src/users/user.entity";
import { BaseEntity } from "../../src/utils/entities/base.entity";

@Entity("teams")
export class Team extends BaseEntity {
  @Column({
    type: "varchar",
    length: 100,
    unique: true,
  })
  name: string;

  @ApiHideProperty()
  @ManyToMany((type) => User, (user) => user.teams, { eager: false })
  @JoinTable()
  users: Relation<User[]>;

  @ApiHideProperty()
  @ManyToMany(() => Project, (project) => project.teams, { eager: false })
  projects: Relation<Project[]>;
}
