// src/domain/v1/template/dto/res/template-response.dto.ts
import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { DiscountResponseDto } from '../../../discount/dto/res/discount-response.dto';

export class TemplateResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' }) @Expose() id: number;
  @ApiProperty({ description: '우선순위' }) @Expose() priority: number;
  @ApiProperty({ description: '제목' }) @Expose() title: string;
  @ApiProperty({ description: '구분' }) @Expose() diff: string;
  @ApiProperty({ description: '위도' }) @Expose() latitude: number;
  @ApiProperty({ description: '경도' }) @Expose() longitude: number;
  @ApiProperty({ description: '제한거리' }) @Expose() distance: number;
  @ApiProperty({ description: '활성 여부' }) @Expose() active: boolean;

  @ApiProperty({
    type: () => [DiscountResponseDto],
    description: '연결된 할인 리스트',
  })
  @Expose()
  @Type(() => DiscountResponseDto)
  discounts: DiscountResponseDto[];
}
