import { ApiHideProperty } from "@nestjs/swagger";
import * as bcrypt from "bcrypt";
import { Exclude } from "class-transformer";
import { BeforeInsert, Column, Entity } from "typeorm";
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

  @BeforeInsert()
  async beforeInsert() {
    const salt = await bcrypt.genSalt();
    this.password = await bcrypt.hash(this.password, salt);
  }
}
