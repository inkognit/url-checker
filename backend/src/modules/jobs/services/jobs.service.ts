import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import crypto from 'crypto';
import { EJobStatus, EUrlStatus, Job, JobStats } from '../jobs.types';
import { JobRunnerService } from './job-runner.service';
import { JobsStorage } from './jobs.storage';

const ALLOWED_PROTOCOLS = ['http:', 'https:'];

const FINAL_JOB_STATUSES = [EJobStatus.COMPLETED, EJobStatus.CANCELLED, EJobStatus.FAILED];

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  private readonly maxUrlsPerJob: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly jobRunnerService: JobRunnerService,
    private readonly jobsStorage: JobsStorage,
  ) {
    this.maxUrlsPerJob = this.configService.getOrThrow<number>('MAX_URLS_PER_JOB');
  }

  create(urls: string[]): Job {
    const preparedUrls = urls.map((url) => url.trim()).filter((url) => url.length > 0);

    if (!preparedUrls.length) throw new BadRequestException('Список URL не может быть пустым');
    if (preparedUrls.length > this.maxUrlsPerJob)
      throw new BadRequestException(`Слишком много URL: за раз можно проверить не более ${this.maxUrlsPerJob}`);

    preparedUrls.forEach((url) => this._assertValidUrl(url));

    const job: Job = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      startedAt: null,
      finishedAt: null,
      status: EJobStatus.PENDING,
      items: preparedUrls.map((url) => ({
        url,
        status: EUrlStatus.PENDING,
        httpStatus: null,
        errorMessage: null,
        startedAt: null,
        finishedAt: null,
        durationMs: null,
      })),
      cancelled: false,
    };

    this.jobsStorage.save(job);
    this.logger.log(`Создано задание ${job.id}: ${job.items.length} URL`);

    void this.jobRunnerService.run(job);

    return job;
  }

  findAll(): Job[] {
    return this.jobsStorage.findAll().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  findById(id: string): Job {
    const job = this.jobsStorage.findById(id);
    if (!job) throw new NotFoundException('Задание не найдено');

    return job;
  }

  cancel(id: string) {
    const job = this.findById(id);
    if (job.cancelled || FINAL_JOB_STATUSES.includes(job.status))
      throw new BadRequestException('Задание уже завершено и не может быть отменено');

    this.jobRunnerService.cancel(job);
    this.logger.log(`Задание ${job.id} отменено пользователем`);

    return { message: 'ok' };
  }

  getStats(job: Job): JobStats {
    const success = job.items.filter((item) => item.status === EUrlStatus.SUCCESS).length;
    const error = job.items.filter((item) => item.status === EUrlStatus.ERROR).length;
    const cancelled = job.items.filter((item) => item.status === EUrlStatus.CANCELLED).length;

    return {
      total: job.items.length,
      success,
      error,
      processed: success + error + cancelled,
    };
  }

  private _assertValidUrl(url: string): void {
    if (!URL.canParse(url)) throw new BadRequestException(`Некорректный URL: ${url}`);

    const { protocol } = new URL(url);
    if (!ALLOWED_PROTOCOLS.includes(protocol)) throw new BadRequestException(`Некорректный URL: ${url}`);
  }
}
