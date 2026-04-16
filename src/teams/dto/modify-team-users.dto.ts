import { Type } from "class-transformer";
import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt } from "class-validator";

export class ModifyTeamUsersDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Type(() => Number)
  @ArrayUnique()
  userIds: number[];
}
