import { notifications } from '@mantine/notifications';
import { create } from 'zustand';
import { getErrorMessage } from '../../../shared/utils/getErrorMessage';
import { cancelJob, createJob, getJobDetail, getJobs } from './api';
import type { JobDetails, JobListItem } from './types';

type JobsState = {
  jobs: JobListItem[];
  activeJobId: string | null;
  activeJob: JobDetails | null;
  isJobsLoading: boolean;
  isActiveJobLoading: boolean;
  isCreating: boolean;

  loadJobs: () => Promise<void>;
  createJob: (urls: string[]) => Promise<void>;
  selectJob: (id: string) => Promise<void>;
  refreshActiveJob: () => Promise<void>;
  cancelActiveJob: () => Promise<void>;
};

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  activeJob: null,
  isJobsLoading: false,
  isActiveJobLoading: false,
  isCreating: false,

  loadJobs: async () => {
    set({ isJobsLoading: true });

    const jobs = await getJobs().catch(() => null);
    if (jobs) set({ jobs });

    set({ isJobsLoading: false });
  },

  createJob: async (urls) => {
    set({ isCreating: true });

    try {
      const { jobId } = await createJob({ urls });

      set({ activeJobId: jobId, activeJob: null });
      notifications.show({ color: 'green', message: 'Задание создано' });

      await get().loadJobs();
    } catch (error: unknown) {
      notifications.show({ color: 'red', message: getErrorMessage(error) });
    } finally {
      set({ isCreating: false });
    }
  },

  selectJob: async (id) => {
    if (get().activeJobId === id) return;

    set({ activeJobId: id, activeJob: null });

    await get().refreshActiveJob();
  },

  refreshActiveJob: async () => {
    const requestedJobId = get().activeJobId;
    if (!requestedJobId) return;

    const isFirstLoad = !get().activeJob;
    if (isFirstLoad) set({ isActiveJobLoading: true });

    try {
      const job = await getJobDetail(requestedJobId);

      if (job.id !== get().activeJobId) return;

      set({ activeJob: job });
    } catch (error: unknown) {
      if (isFirstLoad && requestedJobId === get().activeJobId) {
        notifications.show({ color: 'red', message: getErrorMessage(error) });
      }
    } finally {
      if (isFirstLoad && requestedJobId === get().activeJobId) {
        set({ isActiveJobLoading: false });
      }
    }
  },

  cancelActiveJob: async () => {
    const { activeJobId } = get();
    if (!activeJobId) return;

    try {
      await cancelJob(activeJobId);
      notifications.show({ color: 'green', message: 'Задание отменено' });

      await get().refreshActiveJob();
      await get().loadJobs();
    } catch (error: unknown) {
      notifications.show({ color: 'red', message: getErrorMessage(error) });
    }
  },
}));
