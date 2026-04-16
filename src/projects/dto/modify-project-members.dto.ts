import { Type } from "class-transformer";
import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt } from "class-validator";

export class ModifyProjectMembersDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Type(() => Number)
  @ArrayUnique()
  ids: number[];
}
