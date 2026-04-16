import { ApiHideProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";
import { BaseEntity } from "src/common/entities/base.entity";
import { User } from "src/users/user.entity";
import { Column, Entity, ManyToOne } from "typeorm";
import { TaskStatus } from "./task.status";

@Entity("tasks")
export class Task extends BaseEntity {
  @Column()
  title: string;

  @Column()
  content: string;

  @Column({
    type: "integer",
  })
  status: TaskStatus;

  @Exclude({ toPlainOnly: true })
  @ManyToOne((type) => User, { eager: false })
  @ApiHideProperty()
  user: User;
}
