import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
import { Expose, Type } from 'class-transformer';

export class DiscountResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '업체 정보' })
  @Expose()
  @Type(() => CompanyResponseDto)
  company: CompanyResponseDto;

  @ApiProperty({ description: '1차 카테고리' })
  @Expose()
  category1: string[];

  @ApiProperty({ description: '2차 카테고리' })
  @Expose()
  category2: string[];
}
