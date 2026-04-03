import { ArrayNotEmpty, IsArray } from "class-validator";

export class AddTeamUsersDto {
  @ArrayNotEmpty()
  users: number[];
}
