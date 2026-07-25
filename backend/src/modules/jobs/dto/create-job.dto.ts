import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsString } from 'class-validator';

const MAX_URLS_HARD_LIMIT = 500;

export class CreateJobDto {
  @ApiProperty({
    description: 'Список URL для проверки',
    example: ['https://example.com', 'https://ya.ru'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Список URL не может быть пустым' })
  @ArrayMaxSize(MAX_URLS_HARD_LIMIT, {
    message: `Слишком большой запрос: в одном задании допустимо не более ${MAX_URLS_HARD_LIMIT} элементов`,
  })
  @IsString({ each: true })
  urls: string[];
}
