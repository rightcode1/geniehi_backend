import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';

export class DiscountResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '업체 정보' })
  @Expose()
  @Type(() => CompanyResponseDto)
  @Transform(({ value }: { value: CompanyResponseDto }) =>
    !value ? null : value,
  )
  company?: CompanyResponseDto;

  @ApiProperty({ description: '1차 카테고리' })
  @Expose()
  category1: string[];

  @ApiProperty({ description: '2차 카테고리' })
  @Expose()
  category2: string[];

  @ApiProperty({ description: '할인명' })
  @Expose()
  name: string;

  @ApiProperty({ description: '할인 설명' })
  @Expose()
  description: string;

  @ApiProperty({ description: '정가' })
  @Expose()
  price: number;

  @ApiProperty({ description: '할인가' })
  @Expose()
  discountPrice: number;

  @ApiProperty({ description: 'URL' })
  @Expose()
  url: string;

  @ApiProperty({ description: '최근 광고 시작 시각', required: false })
  @Expose()
  adStartedAt?: Date | null;

  @ApiProperty({ description: '이미지 리스트', type: [CommonImageResponseDto] })
  @Expose()
  @Type(() => CommonImageResponseDto)
  images: CommonImageResponseDto[];

  @ApiProperty({ description: '내가 찜했는지', required: false })
  @Expose()
  isBookmarked?: boolean;

  @ApiProperty({ description: '총 찜 개수', required: false })
  @Expose()
  bookmarkCount?: number;
}
