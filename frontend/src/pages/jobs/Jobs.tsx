import { Box, Card, Center, Group, Stack, Text } from '@mantine/core';
import { useEffect } from 'react';
import { useJobsStore } from '../../entities/job/model/store';
import { isFinalJobStatus } from '../../shared/utils/isFinalJobStatus';
import { CreateJobForm } from '../../widgets/create-job-form/CreateJobForm';
import { JobDetail } from '../../widgets/job-detail/JobDetail';
import { JobsList } from '../../widgets/jobs-list/JobsList';

const POLL_INTERVAL_MS = 1500;

export const Jobs = () => {
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const loadJobs = useJobsStore((state) => state.loadJobs);
  const refreshActiveJob = useJobsStore((state) => state.refreshActiveJob);

  useEffect(() => {
    const update = () => {
      void loadJobs();
    };
    update();

    const interval = setInterval(update, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!activeJobId) return;

    const update = () => {
      if (isFinalJobStatus(useJobsStore.getState().activeJob?.status)) return;

      void refreshActiveJob();
    };
    update();

    const interval = setInterval(update, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [activeJobId]);

  return (
    <Group align='flex-start' gap={16} wrap='nowrap'>
      <Stack gap={16} w={'25rem'} miw={'25rem'}>
        <CreateJobForm />
        <JobsList />
      </Stack>
      <Box flex={1}>
        {activeJobId ? (
          <JobDetail />
        ) : (
          <Card withBorder radius={'md'} p={'1.5rem'}>
            <Center h={'8rem'}>
              <Text c='dimmed' fz={'0.9rem'}>
                Выберите задание из списка слева или создайте новое
              </Text>
            </Center>
          </Card>
        )}
      </Box>
    </Group>
  );
};
