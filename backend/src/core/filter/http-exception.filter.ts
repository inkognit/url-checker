import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const isServerError = status >= HttpStatus.INTERNAL_SERVER_ERROR;
    const isProd = process.env.NODE_ENV === 'production';
    const message = this._extractMessage(exception);

    if (isServerError) this.logger.error(`${request.method} ${request.url} ${message}`);

    response.status(status).json({
      statusCode: status,
      error: this._extractError(exception, status),
      message: isProd && isServerError ? 'Сервис временно недоступен' : message,
      timestamp: new Date().toISOString(),
    });
  }

  private _extractMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') return response;

      const message = (response as Record<string, unknown>).message;
      if (Array.isArray(message)) return message.join('. ');
      if (typeof message === 'string') return message;
    }

    if (exception instanceof Error) return exception.message;

    return 'Внутренняя ошибка сервера';
  }

  private _extractError(exception: unknown, status: number): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const error = typeof response === 'object' ? (response as Record<string, unknown>).error : null;

      if (typeof error === 'string') return error;
    }

    return status === HttpStatus.INTERNAL_SERVER_ERROR ? 'Internal Server Error' : 'Error';
  }
}
