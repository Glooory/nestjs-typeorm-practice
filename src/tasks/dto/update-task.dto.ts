import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { TaskStatus } from "../task.status";

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  content: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
