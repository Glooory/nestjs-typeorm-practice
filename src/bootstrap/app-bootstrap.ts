import {
  ClassSerializerInterceptor,
  INestApplication,
  RequestMethod,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpAdapterHost, Reflector } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { Logger, LoggerErrorInterceptor } from "nestjs-pino";
import { GlobalExceptionsFilter } from "../common/filters/global-exception.filter";
import { ResponseTransformInterceptor } from "../common/interceptors/response-transform.interceptor";
import { ConfigSchema, IConfigService } from "../config.schema";
import { RoleGuard } from "../users/role.guard";

type HelmetOptions = Parameters<typeof helmet>[0];

function mergeDirectiveValues(
  values: Iterable<unknown> | undefined,
  extras: string[],
): string[] {
  const baseValues = values
    ? Array.from(values).filter(
        (value): value is string => typeof value === "string",
      )
    : [];

  return Array.from(new Set([...baseValues, ...extras]));
}

export function createAppValidationPipe() {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  });
}

export function createHelmetOptions(
  stage: ConfigSchema["STAGE"],
): HelmetOptions {
  if (stage !== "development") {
    return {
      contentSecurityPolicy: true,
    };
  }

  const defaultDirectives = helmet.contentSecurityPolicy.getDefaultDirectives();

  return {
    contentSecurityPolicy: {
      directives: {
        ...defaultDirectives,
        "script-src": mergeDirectiveValues(defaultDirectives["script-src"], [
          "'unsafe-inline'",
        ]),
        "style-src": mergeDirectiveValues(defaultDirectives["style-src"], [
          "'unsafe-inline'",
        ]),
        "img-src": mergeDirectiveValues(defaultDirectives["img-src"], [
          "data:",
        ]),
      },
    },
  };
}

export async function configureApp(app: INestApplication): Promise<void> {
  const configService: IConfigService = app.get(ConfigService);
  const stage = configService.getOrThrow("STAGE");

  const documentConfig = new DocumentBuilder()
    .setTitle("Nestjs Typeorm Practice")
    .setDescription("Nestjs Typeorm Practice")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup("api", app, documentFactory);

  const httpAdapter = app.getHttpAdapter();
  const httpAdapterInstance = httpAdapter.getInstance();
  if (typeof httpAdapterInstance.disable === "function") {
    httpAdapterInstance.disable("x-powered-by");
  }
  app.use(helmet(createHelmetOptions(stage)));

  app.useLogger(app.get(Logger));
  app.useGlobalPipes(createAppValidationPipe());
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new LoggerErrorInterceptor(),
    new ResponseTransformInterceptor(),
  );
  app.useGlobalGuards(app.get(RoleGuard));
  app.useGlobalFilters(
    new GlobalExceptionsFilter(app.get(HttpAdapterHost), app.get(Logger)),
  );

  app.setGlobalPrefix("api", {
    exclude: [{ path: "health", method: RequestMethod.GET }],
  });
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });
}
