import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class CommonMessageResponseDto {
  @Expose()
  @ApiProperty({ description: 'Результат операции', example: 'ok' })
  message: string;

  constructor(partial: Partial<CommonMessageResponseDto>) {
    Object.assign(this, partial);
  }
}
