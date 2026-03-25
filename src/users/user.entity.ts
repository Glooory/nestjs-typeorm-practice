import * as bcrypt from "bcrypt";
import { Role } from "src/auth/models/roles.model";
import { DefaultEntity } from "src/utils/entities/default.entity";
import { BeforeInsert, Column, Entity } from "typeorm";

@Entity("users")
export class User extends DefaultEntity {
  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  @Column({ select: false, nullable: true, name: "refresh_token" })
  refreshToken: string;

  @Column({ name: "first_name" })
  firstName: string;

  @Column({ name: "last_name" })
  lastName: string;

  @Column({
    type: "enum",
    enum: Role,
    default: Role.Customer,
  })
  role: Role;

  @BeforeInsert()
  async hashPassword() {
    if (this.password) {
      const salt = await bcrypt.genSalt();
      this.password = await bcrypt.hash(this.password, salt);
    }
  }
}
