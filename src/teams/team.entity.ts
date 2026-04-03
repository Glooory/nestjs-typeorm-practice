import { User } from "src/users/user.entity";
import { BaseEntity } from "src/utils/entities/base.entity";
import { Column, Entity, JoinTable, ManyToMany } from "typeorm";

@Entity("teams")
export class Team extends BaseEntity {
  @Column({
    type: "varchar",
    length: 100,
    unique: true,
  })
  name: string;

  @ManyToMany((type) => User, { eager: false })
  @JoinTable()
  users: User[];
}
