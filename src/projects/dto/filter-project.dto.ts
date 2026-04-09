import { Transform, Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class FilterProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(0)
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
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  memberIds?: number[];

  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  teamIds?: number[];
}
