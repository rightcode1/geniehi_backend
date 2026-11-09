import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';

export class CompanyResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '유저 고유키' })
  @Expose()
  userId: number;

  @ApiProperty({ description: '카테고리' })
  @Expose()
  category: string;

  @ApiProperty({ description: '업체명' })
  @Expose()
  name: string;

  @ApiProperty({ description: '업체 설명' })
  @Expose()
  description: string;

  @ApiProperty({ description: '업체 주소' })
  @Expose()
  address: string;

  @ApiProperty({ description: '업체 상세 주소' })
  @Expose()
  addressDetail: string;

  @ApiProperty({ description: '대표자명' })
  @Expose()
  ownerName: string;

  @ApiProperty({ description: '위도' })
  @Expose()
  latitude: number;

  @ApiProperty({ description: '경도' })
  @Expose()
  longitude: number;

  @ApiProperty({ description: '전화번호' })
  @Expose()
  tel: string;

  @ApiProperty({ description: '활성화 여부' })
  @Expose()
  active: boolean;

  @ApiProperty({ description: '버튼 타입(RESERVE/INFO)', required: false })
  @Expose()
  actionButtonType?: string;

  @ApiProperty({ description: '버튼 URL', required: false })
  @Expose()
  actionButtonUrl?: string;


  @ApiProperty({ description: '할인 수', required: false })
  @Expose()
  discountCount?: number;

  @ApiProperty({ description: '쿠폰 수', required: false })
  @Expose()
  couponCount?: number;

  @ApiProperty({ description: '노출 수', required: false })
  @Expose()
  impressionCount?: number;

  @ApiProperty({ description: '클릭 수', required: false })
  @Expose()
  clickCount?: number;
  @ApiProperty({ description: '이미지 리스트', type: [CommonImageResponseDto] })
  @Expose()
  @Type(() => CommonImageResponseDto)
  images: CommonImageResponseDto[];
}
