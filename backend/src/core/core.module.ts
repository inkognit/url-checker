import { ClassSerializerInterceptor, Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import Joi from 'joi';
import { LoggingInterceptor } from './interceptors/logs.interceptor';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
        ALLOWED_ORIGINS: Joi.string().default('http://localhost:5173'),
        HEAD_TIMEOUT_MS: Joi.number().default(10_000),
        ARTIFICIAL_DELAY_MAX_MS: Joi.number().default(10_000),
        MAX_URLS_PER_JOB: Joi.number().default(500),
      }),
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
  ],
  exports: [],
})
export class CoreModule {}
