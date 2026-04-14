import { Transform, TransformFnParams } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { PaginationFilterDto } from "src/utils/dto/pagination-filter.dto";

export class SearchFilterDto extends PaginationFilterDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }: TransformFnParams) => value?.trim())
  search?: string = "";
}
