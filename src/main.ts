import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import "reflect-metadata";
import { AppModule } from "./app.module";
import { configureApp } from "./bootstrap/app-bootstrap";
import { IConfigService } from "./config.schema";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  await configureApp(app);
  const configService: IConfigService = app.get(ConfigService);
  await app.listen(configService.get("PORT") ?? 3001, "0.0.0.0");
}

bootstrap();
