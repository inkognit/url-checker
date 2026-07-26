import { Button, Card, Stack, Textarea, Title } from '@mantine/core';
import { IconPlayerPlay } from '@tabler/icons-react';
import { Controller, useForm } from 'react-hook-form';
import { useJobsStore } from '../../entities/job/model/store';

interface FormValues {
  urls: string;
}

const URL_PATTERN = /^https?:\/\/\S+$/i;

const MAX_URLS_PER_JOB = 500;

const splitUrls = (value: string) =>
  value
    .split('\n')
    .map((url) => url.trim())
    .filter(Boolean);

export const CreateJobForm = () => {
  const form = useForm<FormValues>({ defaultValues: { urls: '' } });
  const isCreating = useJobsStore((state) => state.isCreating);
  const createJob = useJobsStore((state) => state.createJob);

  const handleCreate = async ({ urls }: FormValues) => {
    await createJob(splitUrls(urls));
    form.reset();
  };

  return (
    <Card withBorder radius={'md'} p={'1rem'}>
      <form onSubmit={form.handleSubmit(handleCreate)}>
        <Stack gap={12}>
          <Title order={4} fz={'1rem'}>
            Новое задание
          </Title>
          <Controller
            render={({ field, fieldState }) => (
              <Textarea
                {...field}
                label='Список URL'
                description='По одному адресу на строку'
                placeholder={'https://example.com\nhttps://ya.ru'}
                error={fieldState.error?.message}
                autosize
                minRows={6}
                maxRows={14}
                disabled={isCreating}
              />
            )}
            name='urls'
            control={form.control}
            rules={{
              validate: (value) => {
                const urls = splitUrls(value);
                if (!urls.length) return 'Список URL не может быть пустым';
                if (urls.length > MAX_URLS_PER_JOB)
                  return `За один раз можно проверить не более ${MAX_URLS_PER_JOB} URL`;

                const invalid = urls.find((url) => !URL_PATTERN.test(url));
                return invalid ? `Некорректный URL: ${invalid}` : true;
              },
            }}
          />
          <Button
            type='submit'
            loading={isCreating}
            leftSection={<IconPlayerPlay size={16} />}
          >
            Запустить проверку
          </Button>
        </Stack>
      </form>
    </Card>
  );
};
