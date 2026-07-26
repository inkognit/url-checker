import {
  Button,
  Card,
  Center,
  Group,
  Loader,
  Progress,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { IconPlayerStop } from '@tabler/icons-react';
import { useJobsStore } from '../../entities/job/model/store';
import { isFinalJobStatus } from '../../shared/utils/isFinalJobStatus';
import { JobStatusBadge } from '../job-status-badge/JobStatusBadge';

export const JobDetail = () => {
  const activeJob = useJobsStore((state) => state.activeJob);
  const isActiveJobLoading = useJobsStore((state) => state.isActiveJobLoading);
  const cancelActiveJob = useJobsStore((state) => state.cancelActiveJob);

  const handleCancel = () => {
    void cancelActiveJob();
  };

  if (isActiveJobLoading) {
    return (
      <Card withBorder radius={'md'} p={'1.5rem'}>
        <Center h={'8rem'}>
          <Loader color='blue' type='bars' />
        </Center>
      </Card>
    );
  }

  if (!activeJob) return null;

  return (
    <Card withBorder radius={'md'} p={'1rem'}>
      <Stack gap={14}>
        <Group justify='space-between' gap={10} wrap='nowrap'>
          <Stack gap={4}>
            <Title order={4} fz={'1rem'}>
              Задание {activeJob.id}
            </Title>
            <Text fz={'0.8rem'} c='dimmed'>
              Создано {new Date(activeJob.createdAt).toLocaleString('ru-RU')}
            </Text>
          </Stack>
          <Group gap={10} wrap='nowrap'>
            <JobStatusBadge status={activeJob.status} />
            {!isFinalJobStatus(activeJob.status) && (
              <Button
                color='red'
                variant='light'
                onClick={handleCancel}
                leftSection={<IconPlayerStop size={16} />}
              >
                Отменить задание
              </Button>
            )}
          </Group>
        </Group>

        <Stack gap={6}>
          <Group justify='space-between' gap={8}>
            <Text fz={'0.85rem'}>
              {activeJob.processed} из {activeJob.total} обработано
            </Text>
            <Text fz={'0.8rem'} c='dimmed'>
              успешно: {activeJob.success}, с ошибкой: {activeJob.error}
            </Text>
          </Group>
          <Progress
            value={(activeJob.processed / activeJob.total) * 100}
            radius={'xs'}
            animated={!isFinalJobStatus(activeJob.status)}
          />
        </Stack>

        <Table.ScrollContainer minWidth={'40rem'}>
          <Table striped highlightOnHover fz={'0.85rem'} verticalSpacing={'0.4rem'}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>URL</Table.Th>
                <Table.Th w={'8rem'}>Статус</Table.Th>
                <Table.Th w={'5rem'}>HTTP</Table.Th>
                <Table.Th w={'7rem'}>Длительность</Table.Th>
                <Table.Th w={'12rem'}>Ошибка</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {activeJob.items.map((item, index) => (
                <Table.Tr key={`${item.url}-${index}`}>
                  <Table.Td>{item.url}</Table.Td>
                  <Table.Td>
                    <JobStatusBadge status={item.status} />
                  </Table.Td>
                  <Table.Td>{item.httpStatus ?? '—'}</Table.Td>
                  <Table.Td>
                    {item.durationMs === null
                      ? '—'
                      : `${(item.durationMs / 1000).toFixed(1)} с`}
                  </Table.Td>
                  <Table.Td>
                    <Text fz={'0.8rem'} c={item.errorMessage ? 'red' : 'dimmed'}>
                      {item.errorMessage ?? '—'}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Stack>
    </Card>
  );
};
