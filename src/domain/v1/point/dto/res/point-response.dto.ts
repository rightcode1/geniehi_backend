import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class PointResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '유저 id' })
  @Expose()
  userId: number;

  @ApiProperty({ description: '유저 이름', required: false })
  @Expose()
  @IsOptional()
  userName?: string;

  @ApiProperty({ description: '유저 계정', required: false })
  @Expose()
  @IsOptional()
  username?: string;

  @ApiProperty({ description: '유저 연락처', required: false })
  @Expose()
  @IsOptional()
  userTel?: string;

  @ApiProperty({ description: '제목' })
  @Expose()
  title: string;

  @ApiProperty({ description: '하트 수' })
  @Expose()
  heartCount: number;

  @ApiProperty({ description: '결제 금액' })
  @Expose()
  @IsOptional()
  price: number;

  @ApiProperty({ description: '상태' })
  @Expose()
  status: string;
}
