import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './core/filter/http-exception.filter';

export const setupApp = (app: INestApplication): void => {
  const configService = app.get(ConfigService);
  const isProd = configService.getOrThrow<string>('NODE_ENV') === 'production';

  app.enableShutdownHooks();
  app.enableCors({
    origin: configService.getOrThrow<string>('ALLOWED_ORIGINS').split(','),
    credentials: true,
  });
  app.setGlobalPrefix('api');

  if (!isProd) {
    const config = new DocumentBuilder()
      .setTitle('Сервис проверки URL')
      .setDescription('Асинхронная проверка списка URL с ограничением параллелизма на одно задание')
      .setVersion('1.0.0')
      .build();

    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  }

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
};
