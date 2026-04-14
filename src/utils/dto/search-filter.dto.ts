import { IsOptional, IsString } from "class-validator";
import { PaginationFilterDto } from "src/utils/dto/pagination-filter.dto";

export class SearchFilterDto extends PaginationFilterDto {
  @IsOptional()
  @IsString()
  search?: string;
}
