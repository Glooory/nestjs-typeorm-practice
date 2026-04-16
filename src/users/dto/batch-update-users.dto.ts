import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
} from "class-validator";
import { UserRole } from "../user-role.enum";

export class BatchUpdateUsersDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Type(() => Number)
  @ArrayUnique()
  ids: number[];

  @IsEnum(UserRole)
  role: UserRole;
}
