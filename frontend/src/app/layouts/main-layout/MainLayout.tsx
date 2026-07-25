import { Box, Container, Group, Stack, Text, Title } from '@mantine/core';
import { IconWorldSearch } from '@tabler/icons-react';
import type { ReactNode } from 'react';

export const MainLayout = ({ children }: { children: ReactNode }) => (
  <Box mih={'100vh'} bg='gray.0'>
    <Container size='xl' py={'1.5rem'}>
      <Stack gap={16}>
        <Group gap={10} align='center'>
          <IconWorldSearch size={28} />
          <Stack gap={0}>
            <Title order={2} fz={'1.35rem'}>
              Проверка списка URL
            </Title>
            <Text c='dimmed' fz={'0.8rem'}>
              Асинхронная проверка доступности адресов, не более 5 запросов на задание
            </Text>
          </Stack>
        </Group>
        {children}
      </Stack>
    </Container>
  </Box>
);
