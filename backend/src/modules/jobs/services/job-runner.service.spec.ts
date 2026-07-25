import { CheckResult, EJobStatus, EUrlStatus, Job } from '../jobs.types';
import { JobRunnerService, MAX_CONCURRENT_PER_JOB } from './job-runner.service';
import { UrlCheckService } from './url-check.service';

const URLS_COUNT = 20;

const CHECK_DURATION_MS = 20;

const createJob = (urlsCount: number): Job => ({
  id: 'job-1',
  createdAt: new Date(),
  startedAt: null,
  finishedAt: null,
  status: EJobStatus.PENDING,
  items: Array.from({ length: urlsCount }, (_, index) => ({
    url: `https://example.com/${index}`,
    status: EUrlStatus.PENDING,
    httpStatus: null,
    errorMessage: null,
    startedAt: null,
    finishedAt: null,
    durationMs: null,
  })),
  cancelled: false,
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const createService = (check: jest.Mock): JobRunnerService =>
  new JobRunnerService({ check } as unknown as UrlCheckService);

describe('JobRunnerService', () => {
  it('держит не более пяти одновременных проверок на задание', async () => {
    let current = 0;
    let peak = 0;
    const check = jest.fn(async (): Promise<CheckResult> => {
      current++;
      peak = Math.max(peak, current);
      await sleep(CHECK_DURATION_MS);
      current--;

      return { httpStatus: 200, errorMessage: null };
    });
    const service = createService(check);
    const job = createJob(URLS_COUNT);

    await service.run(job);

    expect(peak).toBe(MAX_CONCURRENT_PER_JOB);
    expect(check).toHaveBeenCalledTimes(URLS_COUNT);
    expect(job.items.every((item) => item.status === EUrlStatus.SUCCESS)).toBe(true);
  });

  it('по отмене закрывает непроверенные URL и не трогает оставшиеся', async () => {
    const check = jest.fn(async (): Promise<CheckResult> => {
      await sleep(CHECK_DURATION_MS);

      return { httpStatus: 200, errorMessage: null };
    });
    const service = createService(check);
    const job = createJob(URLS_COUNT);

    const running = service.run(job);
    await sleep(CHECK_DURATION_MS + 5);
    service.cancel(job);
    await running;

    expect(job.status).toBe(EJobStatus.CANCELLED);
    expect(check.mock.calls.length).toBeLessThan(URLS_COUNT);
    expect(job.items.some((item) => item.status === EUrlStatus.CANCELLED)).toBe(true);
    expect(job.items.every((item) => item.status !== EUrlStatus.PENDING)).toBe(true);
  });

  it('считает итоговый статус: все успешны — completed, все с ошибкой — failed', async () => {
    const successCheck = jest.fn(async (): Promise<CheckResult> => ({ httpStatus: 200, errorMessage: null }));
    const successJob = createJob(MAX_CONCURRENT_PER_JOB);

    await createService(successCheck).run(successJob);

    const errorCheck = jest.fn(async (): Promise<CheckResult> => ({
      httpStatus: null,
      errorMessage: 'Домен не найден',
    }));
    const errorJob = createJob(MAX_CONCURRENT_PER_JOB);

    await createService(errorCheck).run(errorJob);

    expect(successJob.status).toBe(EJobStatus.COMPLETED);
    expect(successJob.finishedAt).toBeInstanceOf(Date);
    expect(errorJob.status).toBe(EJobStatus.FAILED);
    expect(errorJob.items.every((item) => item.status === EUrlStatus.ERROR)).toBe(true);
  });
});
