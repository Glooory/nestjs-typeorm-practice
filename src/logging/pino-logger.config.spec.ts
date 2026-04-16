import { createPinoLoggerOptions } from "./pino-logger.config";

describe("createPinoLoggerOptions", () => {
  it("uses pretty logs in development and redacts sensitive fields", () => {
    const options = createPinoLoggerOptions("development");
    const autoLogging =
      typeof options.autoLogging === "object" ? options.autoLogging : undefined;

    expect(options.transport).toEqual(
      expect.objectContaining({
        target: "pino-pretty",
      }),
    );
    expect(options.redact).toEqual(
      expect.objectContaining({
        paths: expect.arrayContaining([
          "req.headers.authorization",
          "req.headers.cookie",
          "req.body.password",
          "req.body.accessToken",
          "req.body.refreshToken",
        ]),
      }),
    );
    expect(autoLogging?.ignore?.({ url: "/health" } as never)).toBe(true);
    expect(autoLogging?.ignore?.({ url: "/api/v1/users" } as never)).toBe(
      false,
    );
  });

  it("emits JSON logs outside development", () => {
    const options = createPinoLoggerOptions("production");

    expect(options.transport).toBeUndefined();
  });
});
