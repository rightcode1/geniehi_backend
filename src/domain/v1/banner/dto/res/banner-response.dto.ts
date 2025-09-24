import { BaseResponseDto } from '../../../../../shared/dto/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CommonImageResponseDto } from '../../../../../shared/dto/common-image-response.dto';

export class BannerResponseDto extends BaseResponseDto {
  @ApiProperty({ description: '고유키' })
  @Expose()
  id: number;

  @ApiProperty({ description: '광고명' })
  @Expose()
  name: string;

  @ApiProperty({ description: '구분' })
  @Expose()
  diff: string;

  @ApiProperty({ description: 'URL', required: false })
  @Expose()
  url?: string;

  @ApiProperty({ description: '활성 여부' })
  @Expose()
  active: boolean;

  @ApiProperty({ description: '이미지 리스트', type: [CommonImageResponseDto] })
  @Expose()
  @Type(() => CommonImageResponseDto)
  images: CommonImageResponseDto[];

  @ApiProperty({
    description: '썸네일 이미지',
    type: CommonImageResponseDto,
    required: false,
  })
  @Expose()
  @Type(() => CommonImageResponseDto)
  thumbnail?: CommonImageResponseDto;
}
