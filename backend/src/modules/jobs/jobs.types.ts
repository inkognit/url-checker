export enum EJobStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export enum EUrlStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  SUCCESS = 'success',
  ERROR = 'error',
  CANCELLED = 'cancelled',
}

export interface UrlCheck {
  url: string;
  status: EUrlStatus;
  httpStatus: number | null;
  errorMessage: string | null;
  startedAt: Date | null;
  finishedAt: Date | null;
  durationMs: number | null;
}

export interface Job {
  id: string;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  status: EJobStatus;
  items: UrlCheck[];
  cancelled: boolean;
}

export interface Cursor {
  next: number;
}

export interface JobStats {
  total: number;
  success: number;
  error: number;
  processed: number;
}

export interface CheckResult {
  httpStatus: number | null;
  errorMessage: string | null;
}
