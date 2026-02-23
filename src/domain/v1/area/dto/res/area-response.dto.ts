import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';

export class AreaResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '시' })
  @Expose()
  si: string;

  @ApiProperty({ description: '구' })
  @Expose()
  gu: string;

  @ApiProperty({ description: '동', required: false })
  @Expose()
  dong?: string;

  @ApiProperty({ description: '주소' })
  @Expose()
  address: string;

  @ApiProperty({ description: '위도' })
  @Expose()
  latitude: number;

  @ApiProperty({ description: '경도' })
  @Expose()
  longitude: number;
}
