import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupApp } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  setupApp(app);

  await app.listen(configService.getOrThrow('PORT'), '0.0.0.0');

  const url = await app.getUrl();
  const logger = new Logger('Bootstrap');

  logger.log(`App: ${url}`);
  logger.log(`API: ${url}/api/docs`);
}
bootstrap();
