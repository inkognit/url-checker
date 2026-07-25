import ky from 'ky';
import type { ApiErrorResponse } from '../types';

export const api = ky.extend({
  timeout: 10000,
  retry: { limit: 1, retryOnTimeout: true },
  prefixUrl: import.meta.env.VITE_API_URL || '/api/',
  credentials: 'include',
  hooks: {
    beforeError: [
      async (error) => {
        const body = await error.response.json<ApiErrorResponse>().catch(() => null);
        if (body?.message) error.message = body.message;

        return error;
      },
    ],
  },
});
