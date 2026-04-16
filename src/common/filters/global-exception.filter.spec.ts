import { ArgumentsHost, HttpException, HttpStatus } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { Logger } from "nestjs-pino";
import { GlobalExceptionsFilter } from "./global-exception.filter";

describe("GlobalExceptionsFilter", () => {
  const reply = jest.fn();
  const getResponse = jest.fn(() => ({}));
  const getRequest = jest.fn(() => ({
    method: "POST",
    url: "/api/v1/auth/signin",
    body: { password: "Password1!" },
  }));
  const argumentsHost = {
    switchToHttp: () => ({
      getResponse,
      getRequest,
    }),
  } as unknown as ArgumentsHost;
  const httpAdapterHost = {
    httpAdapter: { reply },
  } as unknown as HttpAdapterHost;
  const logger = {
    error: jest.fn(),
  } as unknown as Logger;

  beforeEach(() => {
    reply.mockReset();
    getResponse.mockClear();
    getRequest.mockClear();
    (logger.error as jest.Mock).mockReset();
  });

  it("logs unexpected errors with stack traces", () => {
    const filter = new GlobalExceptionsFilter(httpAdapterHost, logger);
    const exception = new Error("database unavailable");

    filter.catch(exception, argumentsHost);

    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        err: exception,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      }),
      "Unhandled exception",
    );
    expect(reply).toHaveBeenCalledWith(
      {},
      {
        success: false,
        data: null,
        error: {
          message: "database unavailable",
        },
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  });

  it("does not log expected http exceptions as server errors", () => {
    const filter = new GlobalExceptionsFilter(httpAdapterHost, logger);
    const exception = new HttpException("bad request", HttpStatus.BAD_REQUEST);

    filter.catch(exception, argumentsHost);

    expect(logger.error).not.toHaveBeenCalled();
    expect(reply).toHaveBeenCalledWith(
      {},
      {
        success: false,
        data: null,
        error: {
          message: "bad request",
        },
      },
      HttpStatus.BAD_REQUEST,
    );
  });
});
