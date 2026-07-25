import { ApiProperty, PickType } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { EUrlStatus } from '../jobs.types';
import { JobListResponseDto } from './job.response.dto';

@Exclude()
class JobItemResponseDto {
  @Expose()
  @ApiProperty({ description: 'Проверяемый URL', example: 'https://example.com' })
  url: string;

  @Expose()
  @ApiProperty({ description: 'Статус проверки URL', enum: EUrlStatus, example: EUrlStatus.SUCCESS })
  status: EUrlStatus;

  @Expose()
  @ApiProperty({ description: 'HTTP-код ответа', example: 200, nullable: true })
  httpStatus: number | null;

  @Expose()
  @ApiProperty({ description: 'Причина ошибки на русском', example: 'Домен не найден', nullable: true })
  errorMessage: string | null;

  @Expose()
  @ApiProperty({ description: 'Когда URL взяли в работу', example: '2026-07-24T20:00:00.100Z', nullable: true })
  startedAt: Date | null;

  @Expose()
  @ApiProperty({ description: 'Когда проверка завершилась', example: '2026-07-24T20:00:04.320Z', nullable: true })
  finishedAt: Date | null;

  @Expose()
  @ApiProperty({ description: 'Длительность обработки в миллисекундах', example: 4220, nullable: true })
  durationMs: number | null;

  constructor(partial: Partial<JobItemResponseDto>) {
    Object.assign(this, partial);
  }
}

@Exclude()
export class JobDetailResponseDto extends PickType(JobListResponseDto, [
  'id',
  'createdAt',
  'status',
  'total',
  'success',
  'error',
  'processed',
] as const) {
  @Expose()
  @ApiProperty({ description: 'Когда началась обработка', example: '2026-07-24T20:00:00.100Z', nullable: true })
  startedAt: Date | null;

  @Expose()
  @ApiProperty({ description: 'Когда обработка завершилась', example: '2026-07-24T20:01:12.500Z', nullable: true })
  finishedAt: Date | null;

  @Expose()
  @Type(() => JobItemResponseDto)
  @ApiProperty({ description: 'Результаты по каждому URL', type: [JobItemResponseDto] })
  items: JobItemResponseDto[];

  constructor(partial: Partial<JobDetailResponseDto>) {
    super();
    Object.assign(this, partial);
  }
}
