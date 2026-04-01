import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  title: string;

  @IsString()
  @MaxLength(100)
  content: string;
}
