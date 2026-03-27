import { RequestMethod } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { IConfigService } from "./config.schema";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const documentConfig = new DocumentBuilder()
    .setTitle("TypeORM Auth Template")
    .setDescription("Nestjs TypeORM AUth Template")
    .setVersion("1.0")
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup("api", app, documentFactory);

  app.setGlobalPrefix("api/v1", {
    exclude: [{ path: "health", method: RequestMethod.GET }],
  });
  const configService: IConfigService = app.get(ConfigService);
  await app.listen(configService.get("PORT") ?? 3001, "0.0.0.0");
}

bootstrap();
