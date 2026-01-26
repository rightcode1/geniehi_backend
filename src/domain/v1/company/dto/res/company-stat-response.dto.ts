import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class CompanyStatDiscountDto {
  @ApiProperty({ description: '할인 ID' })
  @Expose()
  discountId: number;

  @ApiProperty({ description: '할인명' })
  @Expose()
  discountName: string;

  @ApiProperty({ description: '노출수' })
  @Expose()
  impressionCount: number;

  @ApiProperty({ description: '클릭수' })
  @Expose()
  clickCount: number;
}

export class CompanyStatSeriesDto {
  @ApiProperty({ description: '날짜(YYYY-MM-DD)' })
  @Expose()
  date: string;

  @ApiProperty({ description: '노출수' })
  @Expose()
  impressionCount: number;

  @ApiProperty({ description: '클릭수' })
  @Expose()
  clickCount: number;
}

export class CompanyStatRowDto {
  @ApiProperty({ description: '날짜(YYYY-MM-DD)' })
  @Expose()
  date: string;

  @ApiProperty({ description: '할인 ID' })
  @Expose()
  discountId: number;

  @ApiProperty({ description: '노출수' })
  @Expose()
  impressionCount: number;

  @ApiProperty({ description: '클릭수' })
  @Expose()
  clickCount: number;
}

export class CompanyStatResponseDto {
  @ApiProperty({ description: '노출수 합계' })
  @Expose()
  totalImpressionCount: number;

  @ApiProperty({ description: '클릭수 합계' })
  @Expose()
  totalClickCount: number;

  @ApiProperty({ description: '할인별 통계', type: [CompanyStatDiscountDto] })
  @Expose()
  @Type(() => CompanyStatDiscountDto)
  byDiscount: CompanyStatDiscountDto[];

  @ApiProperty({ description: '일별 통계', type: [CompanyStatSeriesDto] })
  @Expose()
  @Type(() => CompanyStatSeriesDto)
  series: CompanyStatSeriesDto[];

  @ApiProperty({ description: '일별-할인 통계 행', type: [CompanyStatRowDto] })
  @Expose()
  @Type(() => CompanyStatRowDto)
  rows: CompanyStatRowDto[];
}
