import { Injectable } from "@nestjs/common";
import { User } from "./user.entity";

@Injectable()
export class UsersService {
  private users: User[] = [];

  constructor() {}

  getUsers() {
    return this.users;
  }
}
