import { BadRequestException } from "@nestjs/common";
import { isNil } from "lodash";

export const isBefore = (start: Date, end: Date) => {
  return start.getTime() < end.getTime();
};

export const isAfter = (start: Date, end: Date) => {
  return isBefore(end, start);
};

export const validateStartAndEndAt = (
  start?: Date | null,
  end?: Date | null,
) => {
  if (isNil(start) || isNil(end)) {
    return true;
  }

  if (start && end && !isBefore(start, end)) {
    throw new BadRequestException(`End date is before start date`);
  }

  return true;
};
