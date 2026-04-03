import { ArrayNotEmpty } from "class-validator";

export class ModifyTeamUsersDto {
  @ArrayNotEmpty()
  users: number[];
}
