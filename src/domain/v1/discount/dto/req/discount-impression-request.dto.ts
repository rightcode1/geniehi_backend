import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayNotEmpty, IsInt } from 'class-validator';

export class DiscountImpressionRequestDto {
  @ApiProperty({ description: '노출된 할인 ID 리스트' })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  readonly discountIds: number[];
}
