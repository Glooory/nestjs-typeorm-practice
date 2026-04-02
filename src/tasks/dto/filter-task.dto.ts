import { Type } from "class-transformer";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { TaskStatus } from "../task.status";

export class FilterTaskDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @Type(() => Number)
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
