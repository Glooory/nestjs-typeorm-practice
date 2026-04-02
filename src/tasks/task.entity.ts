import { ApiHideProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";
import { User } from "src/users/user.entity";
import { BaseEntity } from "src/utils/entities/base.entity";
import { Column, Entity, ManyToOne } from "typeorm";
import { TaskStatus } from "./task.status";

@Entity("tasks")
export class Task extends BaseEntity {
  @Column()
  title: string;

  @Column()
  content: string;

  @Column()
  status: TaskStatus;

  @Exclude({ toPlainOnly: true })
  @ManyToOne((type) => User, (user) => user.tasks, { eager: false })
  @ApiHideProperty()
  user: User;
}
