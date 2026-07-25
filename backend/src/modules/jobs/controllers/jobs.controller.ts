import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CommonMessageResponseDto } from '../../../core/dto/general.dto';
import { CreateJobDto } from '../dto/create-job.dto';
import { JobDetailResponseDto } from '../dto/job-detail.response.dto';
import { CreateJobResponseDto, JobListResponseDto } from '../dto/job.response.dto';
import { JobsService } from '../services/jobs.service';

@ApiTags('🔗 Проверка URL')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @ApiOperation({
    summary: 'Создать задание на проверку списка URL',
    description: `
Принимает список URL и сразу возвращает ID задания.

✅ Проверка идёт в фоне, не более 5 URL одновременно на одно задание
✅ Несколько заданий обрабатываются параллельно
⚠️ Пустые строки отбрасываются, дубликаты сохраняются
⚠️ Допустимы только схемы http и https
    `.trim(),
  })
  @ApiCreatedResponse({ description: '✅ Задание создано', type: CreateJobResponseDto })
  @ApiBadRequestResponse({ description: '❌ Пустой список, слишком много URL или некорректный URL' })
  create(@Body() dto: CreateJobDto): CreateJobResponseDto {
    const job = this.jobsService.create(dto.urls);

    return new CreateJobResponseDto({ jobId: job.id });
  }

  @Get()
  @ApiOperation({
    summary: 'Список заданий',
    description: `
Все задания, свежие сверху.

📊 По каждому заданию — статус и статистика для прогресса «X из Y»
    `.trim(),
  })
  @ApiOkResponse({ description: '✅ Список заданий', type: JobListResponseDto, isArray: true })
  findAll() {
    const jobs = this.jobsService.findAll();

    return jobs.map((job) => new JobListResponseDto({ ...job, ...this.jobsService.getStats(job) }));
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Детали задания',
    description: `
Задание целиком: статус, статистика и результат по каждому URL.

📋 Любой полученный HTTP-код — это успешная проверка
❌ Если ответа не было — в errorMessage лежит причина на русском
    `.trim(),
  })
  @ApiOkResponse({ description: '✅ Данные задания', type: JobDetailResponseDto })
  @ApiNotFoundResponse({ description: '❌ Задание не найдено' })
  findOne(@Param('id') id: string): JobDetailResponseDto {
    const job = this.jobsService.findById(id);

    return new JobDetailResponseDto({ ...job, ...this.jobsService.getStats(job) });
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Отменить задание',
    description: `
Останавливает обработку задания.

🛑 Непроверенные URL сразу получают статус «отменён»
⏳ Уже отправленные запросы дорабатываются, но их результат не засчитывается
⚠️ Завершённое или уже отменённое задание отменить нельзя — вернётся 400
    `.trim(),
  })
  @ApiOkResponse({ description: '✅ Задание отменено', type: CommonMessageResponseDto })
  @ApiNotFoundResponse({ description: '❌ Задание не найдено' })
  @ApiBadRequestResponse({ description: '❌ Задание уже завершено или отменено' })
  cancel(@Param('id') id: string): CommonMessageResponseDto {
    return new CommonMessageResponseDto(this.jobsService.cancel(id));
  }
}
