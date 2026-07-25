import { api } from '../../../shared/services/api';
import type { CommonMessageResponse } from '../../../shared/types';
import type { CreateJobResponse, JobDetails, JobListItem } from './types';

export const getJobs = async () => {
  const response = await api.get('jobs');
  return response.json<JobListItem[]>();
};

export const getJobDetail = async (id: string) => {
  const response = await api.get(`jobs/${id}`);
  return response.json<JobDetails>();
};

export const createJob = async (json: { urls: string[] }) => {
  const response = await api.post('jobs', { json });
  return response.json<CreateJobResponse>();
};

export const cancelJob = async (id: string) => {
  const response = await api.delete(`jobs/${id}`);
  return response.json<CommonMessageResponse>();
};
