import { ArrayNotEmpty } from "class-validator";

export class ModifyTeamUsersDto {
  @ArrayNotEmpty()
  userIds: number[];
}
