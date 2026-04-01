import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from "@nestjs/common";

@Injectable()
export class NotEmptyPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    const isObject = value !== null && typeof value === "object";
    const hasValues =
      isObject &&
      Object.values(value).some(
        (v) => v !== undefined && v !== null && v !== "",
      );

    if (!hasValues) {
      throw new BadRequestException("Request body cannot be empty");
    }

    return value;
  }
}
