import { Type } from "class-transformer";
import { IsEnum, IsOptional } from "class-validator";
import { SearchFilterDto } from "src/common/dto/search-filter.dto";
import { TaskStatus } from "../task.status";

export class FilterTaskDto extends SearchFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
