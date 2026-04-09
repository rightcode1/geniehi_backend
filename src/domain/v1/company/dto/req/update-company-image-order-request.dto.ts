import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsInt } from 'class-validator';

export class UpdateCompanyImageOrderRequestDto {
  @ApiProperty({
    description: '정렬 순서대로 전달하는 업체 이미지 고유키 배열',
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  readonly imageIds: number[];
}
