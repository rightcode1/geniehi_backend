import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';

export class InterestResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '유저 토큰' })
  @Expose()
  token: number;

  @ApiProperty({ description: '카테고리' })
  @Expose()
  category: string;

  @ApiProperty({ description: '지역' })
  @Expose()
  region: string;

  @ApiProperty({ description: '선택 여부' })
  @Expose()
  isChoice: boolean;
}
