/* 응답 전문 보일러플레이트 프로퍼티를 자동으로 생성하기 위한 DTO */
import { ApiProperty } from '@nestjs/swagger';
import { LocalTimeTransform } from '../decorator/local-time-transform.decorator';
import { Expose } from 'class-transformer';

export class BaseResponseDto {
  @ApiProperty({ description: '생성일' })
  @LocalTimeTransform()
  @Expose()
  createdAt: string;

  @ApiProperty({ description: '수정일' })
  @LocalTimeTransform()
  @Expose()
  updatedAt: string;
}
