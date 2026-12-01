import { ApiProperty } from '@nestjs/swagger';

export class PlaceResponseDto {
  @ApiProperty({ description: '장소 이름 또는 주소' }) name: string;
  @ApiProperty({ description: '주소' }) address: string;
  @ApiProperty() latitude: number;
  @ApiProperty() longitude: number;
}

export class ReverseGeocodeResponseDto {
  @ApiProperty({ example: '경기 하남시 신장동' }) address: string;
}
