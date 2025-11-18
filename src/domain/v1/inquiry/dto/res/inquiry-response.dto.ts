import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class InquiryResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '유저 토큰' })
  @Expose()
  token: string;

  @ApiProperty({ description: '제목' })
  @Expose()
  title: string;

  @ApiProperty({ description: '내용' })
  @Expose()
  content: string;

  @ApiProperty({ description: '답변 제목' })
  @Expose()
  replyTitle: string;

  @ApiProperty({ description: '답변 내용' })
  @Expose()
  replyContent: string;

  @ApiProperty({ description: '답변 일자' })
  @Expose()
  replyDate: string;
}
