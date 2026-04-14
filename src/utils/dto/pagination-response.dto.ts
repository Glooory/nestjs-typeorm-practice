import { ApiProperty } from "@nestjs/swagger";

export class PaginationResponseDto<T> {
  @ApiProperty()
  page: number;

  @ApiProperty()
  pageSize: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  items: T[];

  constructor(page: number, pageSize: number, total: number, items: T[]) {
    this.page = page;
    this.pageSize = pageSize;
    this.total = total;
    this.items = items;
  }
}
