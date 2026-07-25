export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export interface JobListItem {
  id: string;
  createdAt: string;
  status: JobStatus;
  total: number;
  success: number;
  error: number;
  processed: number;
}

export interface UrlCheckItem {
  url: string;
  status: UrlStatus;
  httpStatus: number | null;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  durationMs: number | null;
}

export interface JobDetails extends JobListItem {
  startedAt: string | null;
  finishedAt: string | null;
  items: UrlCheckItem[];
}

export interface CreateJobResponse {
  jobId: string;
}
