import { ApiHideProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";
import { Team } from "src/teams/team.entity";
import { User } from "src/users/user.entity";
import { BaseEntity } from "src/utils/entities/base.entity";
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
} from "typeorm";

@Entity("projects")
export class Project extends BaseEntity {
  @Column({
    length: 100,
  })
  name: string;

  @Column({
    name: "start_at",
    type: "timestamptz",
    nullable: true,
  })
  startAt?: Date;

  @Column({
    name: "end_at",
    type: "timestamptz",
    nullable: true,
  })
  endAt?: Date;

  @ApiHideProperty()
  @ManyToMany((type) => User, { eager: false })
  @JoinTable()
  members: User[];

  @ApiHideProperty()
  @ManyToMany((type) => Team, { eager: false })
  @JoinTable()
  teams: Team[];

  @ManyToOne(() => User, {
    eager: false,
    onDelete: "SET NULL",
  })
  @JoinColumn({
    name: "created_by_id",
  })
  createdBy: User;

  @ApiHideProperty()
  @Column({
    name: "created_by_id",
    nullable: true,
  })
  @Exclude({
    toPlainOnly: true,
  })
  createdById: number;
}
