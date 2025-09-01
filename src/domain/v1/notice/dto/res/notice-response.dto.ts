import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { Expose } from 'class-transformer';

export class NoticeResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '제목' })
  @Expose()
  title: string;

  @ApiProperty({ description: '내용' })
  @Expose()
  content: string;
}
