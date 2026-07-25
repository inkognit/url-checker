import type { JobStatus } from '../../entities/job/model/types';

const FINAL_STATUSES: JobStatus[] = ['completed', 'cancelled', 'failed'];

export const isFinalJobStatus = (status?: JobStatus) =>
  !!status && FINAL_STATUSES.includes(status);
