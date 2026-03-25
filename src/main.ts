import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IConfigService } from './config.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService: IConfigService = app.get(ConfigService);
  await app.listen(configService.get('PORT') ?? 3000);
}

bootstrap();
