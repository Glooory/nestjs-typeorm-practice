import { ArrayNotEmpty, IsArray } from "class-validator";

export class ModifyProjectMembersDto {
  @IsArray()
  @ArrayNotEmpty()
  ids: number[];
}
