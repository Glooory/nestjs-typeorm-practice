import { IncomingMessage } from "http";
import { randomUUID } from "node:crypto";
import { Options } from "pino-http";

type Stage = "development" | "test" | "staging" | "production";

const redactedPaths = [
  "req.headers.authorization",
  "req.headers.cookie",
  "req.body.password",
  "req.body.accessToken",
  "req.body.refreshToken",
] as const;

export function createPinoLoggerOptions(stage: Stage): Options {
  return {
    level:
      stage === "development" ? "debug" : stage === "test" ? "silent" : "info",
    autoLogging: {
      ignore: (req) => req.url === "/health",
    },
    transport:
      stage === "development"
        ? {
            target: "pino-pretty",
            options: {
              colorize: true,
              singleLine: true,
              translateTime: "SYS:standard",
            },
          }
        : undefined,
    genReqId: (req: IncomingMessage & { id?: string }) =>
      req.id ??
      (typeof req.headers["x-request-id"] === "string"
        ? req.headers["x-request-id"]
        : randomUUID()),
    redact: {
      paths: [...redactedPaths],
      censor: "[Redacted]",
    },
  };
}
