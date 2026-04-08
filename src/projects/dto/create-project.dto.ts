import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  IsDate,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateProjectDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt?: Date;

  @IsOptional()
  @ArrayNotEmpty()
  memberIds?: number[];

  @IsOptional()
  @ArrayNotEmpty()
  teamIds?: number[];
}
