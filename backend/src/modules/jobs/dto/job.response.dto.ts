import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { EJobStatus } from '../jobs.types';

@Exclude()
export class CreateJobResponseDto {
  @Expose()
  @ApiProperty({ description: 'ID созданного задания', example: '3f1c8b0e-7a1d-4c9e-9a2f-5b6d1e2c3a4b' })
  jobId: string;

  constructor(partial: Partial<CreateJobResponseDto>) {
    Object.assign(this, partial);
  }
}

@Exclude()
export class JobListResponseDto {
  @Expose()
  @ApiProperty({ description: 'ID задания', example: '3f1c8b0e-7a1d-4c9e-9a2f-5b6d1e2c3a4b' })
  id: string;

  @Expose()
  @ApiProperty({ description: 'Дата создания задания', example: '2026-07-24T20:00:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ description: 'Статус задания', enum: EJobStatus, example: EJobStatus.IN_PROGRESS })
  status: EJobStatus;

  @Expose()
  @ApiProperty({ description: 'Всего URL в задании', example: 10 })
  total: number;

  @Expose()
  @ApiProperty({ description: 'Проверено успешно', example: 3 })
  success: number;

  @Expose()
  @ApiProperty({ description: 'Завершилось ошибкой', example: 1 })
  error: number;

  @Expose()
  @ApiProperty({ description: 'Обработано URL — успешные, ошибочные и отменённые', example: 4 })
  processed: number;

  constructor(partial: Partial<JobListResponseDto>) {
    Object.assign(this, partial);
  }
}
