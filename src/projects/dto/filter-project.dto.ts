import { Transform, Type } from "class-transformer";
import { IsArray, IsDate, IsInt, IsOptional } from "class-validator";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";

export class FilterProjectDto extends SearchFilterDto {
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
