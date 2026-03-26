import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class GeocodeResponseDto {
  @ApiProperty({ description: '검색 주소' })
  @Expose()
  query: string;

  @ApiProperty({ description: '정규화 주소' })
  @Expose()
  address: string;

  @ApiProperty({ description: '위도' })
  @Expose()
  latitude: number;

  @ApiProperty({ description: '경도' })
  @Expose()
  longitude: number;
}
