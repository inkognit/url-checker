import { HTTPError, TimeoutError } from 'ky';

export const getErrorMessage = (error: unknown) => {
  if (error instanceof HTTPError) return error.message;
  if (error instanceof TimeoutError) return 'Превышено время ожидания ответа';

  return 'Не удалось выполнить запрос. Проверьте соединение с сервером';
};
