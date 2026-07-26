import { Card, Group, Stack, Text, Title } from '@mantine/core';
import { useJobsStore } from '../../entities/job/model/store';
import { JobStatusBadge } from '../job-status-badge/JobStatusBadge';

export const JobsList = () => {
  const jobs = useJobsStore((state) => state.jobs);
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const selectJob = useJobsStore((state) => state.selectJob);

  const handleSelect = (id: string) => {
    void selectJob(id);
  };

  return (
    <Stack gap={10}>
      <Title order={4} fz={'1rem'}>
        Задания
      </Title>
      {!jobs.length && (
        <Text c='dimmed' fz={'0.85rem'}>
          Заданий пока нет
        </Text>
      )}
      {jobs.map((job) => (
        <Card
          key={job.id}
          withBorder
          radius={'md'}
          p={'0.75rem'}
          bg={job.id === activeJobId ? 'blue.0' : undefined}
          onClick={() => handleSelect(job.id)}
          className='cursor-pointer'
        >
          <Stack gap={6}>
            <Group justify='space-between' gap={8} wrap='nowrap'>
              <Text fz={'0.8rem'} c='dimmed' truncate>
                {job.id}
              </Text>
              <JobStatusBadge status={job.status} />
            </Group>
            <Group justify='space-between' gap={8}>
              <Text fz={'0.8rem'}>
                {job.processed} из {job.total} обработано
              </Text>
              <Text fz={'0.75rem'} c='dimmed'>
                {new Date(job.createdAt).toLocaleString('ru-RU')}
              </Text>
            </Group>
          </Stack>
        </Card>
      ))}
    </Stack>
  );
};
