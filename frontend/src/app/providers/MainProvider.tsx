import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import type { ReactNode } from 'react';

export const MainProvider = ({ children }: { children: ReactNode }) => (
  <MantineProvider>
    <Notifications position='top-right' />
    {children}
  </MantineProvider>
);
