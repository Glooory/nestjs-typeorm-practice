import { ApiProperty } from "@nestjs/swagger";

export class StandardResponseDto<T> {
  success: boolean;

  @ApiProperty({ nullable: true })
  data: T;

  @ApiProperty({ nullable: true })
  error?: {
    message: string;
  };
}
