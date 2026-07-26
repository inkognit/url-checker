import { Badge } from '@mantine/core';
import type { JobStatus, UrlStatus } from '../../entities/job/model/types';

interface Props {
  status: JobStatus | UrlStatus;
}

const STATUS_LABELS: Record<JobStatus | UrlStatus, string> = {
  pending: 'В очереди',
  in_progress: 'В работе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Не выполнено',
  success: 'Успех',
  error: 'Ошибка',
};

const STATUS_COLORS: Record<JobStatus | UrlStatus, string> = {
  pending: 'gray',
  in_progress: 'blue',
  completed: 'green',
  cancelled: 'orange',
  failed: 'red',
  success: 'green',
  error: 'red',
};

export const JobStatusBadge = ({ status }: Props) => (
  <Badge color={STATUS_COLORS[status]} variant='light' radius={'sm'}>
    {STATUS_LABELS[status]}
  </Badge>
);
