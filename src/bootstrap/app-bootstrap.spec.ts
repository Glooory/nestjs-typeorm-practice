import { BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpAdapterHost, Reflector } from "@nestjs/core";
import helmet from "helmet";
import { Logger, PinoLogger } from "nestjs-pino";
import { RoleGuard } from "../users/role.guard";
import { CreateUserDto } from "../users/dto/create-user.dto";
import {
  configureApp,
  createAppValidationPipe,
  createHelmetOptions,
} from "./app-bootstrap";

describe("app bootstrap helpers", () => {
  describe("createAppValidationPipe", () => {
    it("rejects non-whitelisted request fields", async () => {
      const pipe = createAppValidationPipe();

      await expect(
        pipe.transform(
          {
            email: "user@example.com",
            password: "Password1!",
            username: "tester",
            unexpected: "blocked",
          },
          {
            type: "body",
            metatype: CreateUserDto,
          },
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe("createHelmetOptions", () => {
    it("allows Swagger-compatible inline assets in development", () => {
      const options = createHelmetOptions("development");

      expect(options?.contentSecurityPolicy).toEqual(
        expect.objectContaining({
          directives: expect.objectContaining({
            "script-src": expect.arrayContaining(["'self'", "'unsafe-inline'"]),
            "style-src": expect.arrayContaining(["'self'", "'unsafe-inline'"]),
          }),
        }),
      );
    });

    it("creates valid helmet middleware in development", () => {
      expect(() => helmet(createHelmetOptions("development"))).not.toThrow();
    });

    it("uses default helmet CSP in production", () => {
      const options = createHelmetOptions("production");

      expect(options?.contentSecurityPolicy).toBe(true);
    });
  });

  describe("configureApp", () => {
    it("does not resolve transient PinoLogger from the application context", async () => {
      const configService = {
        getOrThrow: jest.fn().mockReturnValue("development"),
      };
      const logger = {
        log: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
        verbose: jest.fn(),
        fatal: jest.fn(),
      };
      const app = {
        get: jest.fn((token) => {
          if (token === ConfigService) return configService;
          if (token === Logger) return logger;
          if (token === Reflector) return new Reflector();
          if (token === RoleGuard) return {};
          if (token === HttpAdapterHost)
            return { httpAdapter: { reply: jest.fn() } };
          if (token === PinoLogger) {
            throw new Error("PinoLogger should not be resolved");
          }
          return {};
        }),
        getHttpAdapter: jest.fn(() => ({
          getInstance: () => ({
            disable: jest.fn(),
          }),
        })),
        use: jest.fn(),
        useLogger: jest.fn(),
        useGlobalPipes: jest.fn(),
        useGlobalInterceptors: jest.fn(),
        useGlobalGuards: jest.fn(),
        useGlobalFilters: jest.fn(),
        setGlobalPrefix: jest.fn(),
        enableVersioning: jest.fn(),
      };
      const createDocumentSpy = jest
        .spyOn(require("@nestjs/swagger").SwaggerModule, "createDocument")
        .mockReturnValue({} as never);
      const setupSpy = jest
        .spyOn(require("@nestjs/swagger").SwaggerModule, "setup")
        .mockImplementation(() => undefined);

      await expect(configureApp(app as never)).resolves.toBeUndefined();
      expect(app.get).toHaveBeenCalledWith(Logger);
      expect(app.get).not.toHaveBeenCalledWith(PinoLogger);

      createDocumentSpy.mockRestore();
      setupSpy.mockRestore();
    });
  });
});
