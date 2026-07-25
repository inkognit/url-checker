import { Injectable, Logger } from '@nestjs/common';
import { CheckResult, Cursor, EJobStatus, EUrlStatus, Job, UrlCheck } from '../jobs.types';
import { UrlCheckService } from './url-check.service';

export const MAX_CONCURRENT_PER_JOB = 5;

const INTERNAL_ERROR_MESSAGE = 'Внутренняя ошибка обработки';

@Injectable()
export class JobRunnerService {
  private readonly logger = new Logger(JobRunnerService.name);

  constructor(private readonly urlCheckService: UrlCheckService) {}

  async run(job: Job): Promise<void> {
    try {
      job.status = EJobStatus.IN_PROGRESS;
      job.startedAt = new Date();

      const workersCount = Math.min(MAX_CONCURRENT_PER_JOB, job.items.length);
      const cursor: Cursor = { next: 0 };
      const workers = Array.from({ length: workersCount }, () => this._worker(job, cursor));

      await Promise.all(workers);
      this._finalize(job);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);

      this.logger.error(`Задание ${job.id} прервано ошибкой: ${message}`);
      this._failUnfinishedItems(job);
      job.status = EJobStatus.FAILED;
      job.finishedAt = new Date();
    }
  }

  cancel(job: Job): void {
    job.cancelled = true;

    job.items.forEach((item) => {
      if (item.status !== EUrlStatus.PENDING) return;

      item.status = EUrlStatus.CANCELLED;
      item.finishedAt = new Date();
      item.durationMs = null;
    });
  }

  private async _worker(job: Job, cursor: Cursor): Promise<void> {
    while (true) {
      if (job.cancelled) return;

      const item = job.items[cursor.next++];
      if (!item) return;
      if (item.status !== EUrlStatus.PENDING) continue;

      item.status = EUrlStatus.IN_PROGRESS;
      item.startedAt = new Date();

      const result = await this.urlCheckService.check(item.url, job);

      this._applyResult(item, result, job.cancelled);
    }
  }

  private _applyResult(item: UrlCheck, result: CheckResult, isCancelled: boolean): void {
    item.finishedAt = new Date();

    if (isCancelled) {
      item.status = EUrlStatus.CANCELLED;
      item.durationMs = null;
      return;
    }

    const startedMs = item.startedAt ? item.startedAt.getTime() : item.finishedAt.getTime();

    item.status = result.errorMessage ? EUrlStatus.ERROR : EUrlStatus.SUCCESS;
    item.httpStatus = result.httpStatus;
    item.errorMessage = result.errorMessage;
    item.durationMs = item.finishedAt.getTime() - startedMs;
  }

  private _failUnfinishedItems(job: Job): void {
    const finishedAt = new Date();

    job.items.forEach((item) => {
      if (item.status !== EUrlStatus.PENDING && item.status !== EUrlStatus.IN_PROGRESS) return;

      item.status = EUrlStatus.ERROR;
      item.errorMessage = INTERNAL_ERROR_MESSAGE;
      item.finishedAt = finishedAt;
      item.durationMs = finishedAt.getTime() - (item.startedAt ? item.startedAt.getTime() : finishedAt.getTime());
    });
  }

  private _finalize(job: Job): void {
    const hasCancelled = job.items.some((item) => item.status === EUrlStatus.CANCELLED);
    const isAllError = job.items.length > 0 && job.items.every((item) => item.status === EUrlStatus.ERROR);

    if (job.cancelled || hasCancelled) job.status = EJobStatus.CANCELLED;
    else if (isAllError) job.status = EJobStatus.FAILED;
    else job.status = EJobStatus.COMPLETED;

    job.finishedAt = new Date();
  }
}
