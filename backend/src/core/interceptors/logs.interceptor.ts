import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      tap({
        next: () => this.logger.log(this._format(request, response.statusCode, start)),
        error: (error: unknown) => {
          const status = error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

          this.logger.warn(this._format(request, status, start));
        },
      }),
    );
  }

  private _format(request: Request, status: number, startMs: number): string {
    return `${request.method} ${request.originalUrl} ${status} ${Date.now() - startMs} ms`;
  }
}
