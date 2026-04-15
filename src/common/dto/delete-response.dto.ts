import { ApiProperty } from "@nestjs/swagger";

export class DeleteResponseDto {
  ids?: number[];

  @ApiProperty({ default: true })
  deleted: boolean;

  constructor(id: number | number[], deleted = true) {
    if (Array.isArray(id)) {
      this.ids = id;
    } else {
      this.ids = [id];
    }
    this.deleted = deleted;
  }
}
