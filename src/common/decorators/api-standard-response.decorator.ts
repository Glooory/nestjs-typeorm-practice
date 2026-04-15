import { applyDecorators, Type } from "@nestjs/common";
import {
  ApiExtraModels,
  ApiResponse,
  ApiResponseOptions,
  getSchemaPath,
} from "@nestjs/swagger";
import { StandardResponseDto } from "src/common/dto/standard-response.dto";
import { PaginationResponseDto } from "../dto/pagination-response.dto";

export const ApiStandardResponse = <T extends Type<any>>(
  model: T,
  option: {
    status?: ApiResponseOptions["status"];
    isArray?: boolean;
    isPaginated?: boolean;
  } = {
    status: 200,
    isArray: false,
    isPaginated: false,
  },
) => {
  const { status = 200, isArray = false, isPaginated = false } = option;

  const dataSchema = isPaginated
    ? {
        allOf: [
          { $ref: getSchemaPath(PaginationResponseDto) },
          {
            properties: {
              items: {
                type: "array",
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      }
    : isArray
      ? {
          type: "array",
          items: { $ref: getSchemaPath(model) },
        }
      : { $ref: getSchemaPath(model) };

  return applyDecorators(
    ApiExtraModels(StandardResponseDto, model),
    ApiResponse({
      status,
      schema: {
        title: `StandardResponseOf${model.name}`,
        allOf: [
          { $ref: getSchemaPath(StandardResponseDto) },
          {
            properties: {
              data: dataSchema,
            },
          },
        ],
      },
    }),
  );
};
