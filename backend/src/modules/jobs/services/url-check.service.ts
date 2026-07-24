import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { CheckResult, Job } from '../jobs.types';

export const CANCEL_POLL_MS = 250;

const MAX_REDIRECTS = 5;

const SSL_ERROR_CODES = ['DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN'];

const SSL_ERROR_PREFIXES = ['CERT_', 'ERR_TLS_', 'ERR_SSL_'];

@Injectable()
export class UrlCheckService {
  private readonly client: AxiosInstance;

  private readonly artificialDelayMaxMs: number;

  constructor(private readonly configService: ConfigService) {
    this.artificialDelayMaxMs = this.configService.getOrThrow<number>('ARTIFICIAL_DELAY_MAX_MS');
    this.client = axios.create({
      timeout: this.configService.getOrThrow<number>('HEAD_TIMEOUT_MS'),
      maxRedirects: MAX_REDIRECTS,
      validateStatus: () => true,
    });
  }

  async check(url: string, job: Job): Promise<CheckResult> {
    let result: CheckResult;

    try {
      const { status } = await this.client.head(url);
      result = { httpStatus: status, errorMessage: null };
    } catch (error: unknown) {
      result = { httpStatus: null, errorMessage: this._normalizeError(error) };
    }

    await this._sleepInterruptible(this._randomDelayMs(), job);

    return result;
  }

  private _normalizeError(error: unknown): string {
    const code = axios.isAxiosError(error) ? (error.code ?? '') : '';

    if (code === 'ECONNABORTED' || code === 'ETIMEDOUT') return 'Превышено время ожидания ответа';
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'Домен не найден';
    if (code === 'ECONNREFUSED') return 'Соединение отклонено';
    if (code === 'ECONNRESET') return 'Соединение разорвано';
    if (this._isSslErrorCode(code)) return 'Ошибка SSL-сертификата';

    return 'Не удалось выполнить запрос';
  }

  private _isSslErrorCode(code: string): boolean {
    return SSL_ERROR_CODES.includes(code) || SSL_ERROR_PREFIXES.some((prefix) => code.startsWith(prefix));
  }

  private _randomDelayMs(): number {
    return Math.floor(Math.random() * (this.artificialDelayMaxMs + 1));
  }

  private async _sleepInterruptible(totalMs: number, job: Job): Promise<void> {
    const start = Date.now();

    while (Date.now() - start < totalMs) {
      if (job.cancelled) return;

      const restMs = totalMs - (Date.now() - start);
      await new Promise((resolve) => setTimeout(resolve, Math.min(CANCEL_POLL_MS, restMs)));
    }
  }
}
