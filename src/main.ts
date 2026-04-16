import {
  ClassSerializerInterceptor,
  RequestMethod,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpAdapterHost, NestFactory, Reflector } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import "reflect-metadata";
import { AppModule } from "./app.module";
import { GlobalExceptionsFilter } from "./common/filters/global-exception.filter";
import { LatencyLoggingInterceptor } from "./common/interceptors/latency-logging.interceptor";
import { ResponseTransformInterceptor } from "./common/interceptors/response-transform.interceptor";
import { IConfigService } from "./config.schema";
import { RoleGuard } from "./users/role.guard";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const documentConfig = new DocumentBuilder()
    .setTitle("Nestjs Typeorm Practice")
    .setDescription("Nestjs Typeorm Practice")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup("api", app, documentFactory);

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new ResponseTransformInterceptor(),
    new LatencyLoggingInterceptor(),
  );
  app.useGlobalGuards(new RoleGuard(app.get(Reflector)));

  app.useGlobalFilters(new GlobalExceptionsFilter(app.get(HttpAdapterHost)));

  app.setGlobalPrefix("api", {
    exclude: [{ path: "health", method: RequestMethod.GET }],
  });
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });
  const configService: IConfigService = app.get(ConfigService);
  await app.listen(configService.get("PORT") ?? 3001, "0.0.0.0");
}

bootstrap();
