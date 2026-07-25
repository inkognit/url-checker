import { ConfigService } from '@nestjs/config';
import axios, { AxiosError, AxiosInstance } from 'axios';
import { EJobStatus, Job } from '../jobs.types';
import { UrlCheckService } from './url-check.service';

const URL_UNDER_TEST = 'https://example.com/page';

const CONFIG_VALUES: Record<string, number> = {
  ARTIFICIAL_DELAY_MAX_MS: 0,
  HEAD_TIMEOUT_MS: 10_000,
};

const createJob = (): Job => ({
  id: 'job-1',
  createdAt: new Date(),
  startedAt: null,
  finishedAt: null,
  status: EJobStatus.IN_PROGRESS,
  items: [],
  cancelled: false,
});

const createService = (head: jest.Mock): UrlCheckService => {
  jest.spyOn(axios, 'create').mockReturnValue({ head } as unknown as AxiosInstance);
  const configService = { getOrThrow: (key: string) => CONFIG_VALUES[key] };

  return new UrlCheckService(configService as unknown as ConfigService);
};

describe('UrlCheckService', () => {
  it('считает ответ 404 успешной проверкой', async () => {
    const head = jest.fn().mockResolvedValue({ status: 404 });
    const service = createService(head);

    const result = await service.check(URL_UNDER_TEST, createJob());

    expect(head).toHaveBeenCalledWith(URL_UNDER_TEST);
    expect(result).toEqual({ httpStatus: 404, errorMessage: null });
  });

  it('переводит ENOTFOUND в русское сообщение об ошибке', async () => {
    const head = jest.fn().mockRejectedValue(new AxiosError('getaddrinfo ENOTFOUND example.com', 'ENOTFOUND'));
    const service = createService(head);

    const result = await service.check(URL_UNDER_TEST, createJob());

    expect(result).toEqual({ httpStatus: null, errorMessage: 'Домен не найден' });
  });
});
