import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional } from 'class-validator';
import { Banner } from '../../entities/banner.entity';

export class CreateBannerRequestDto {
  @ApiProperty({ description: '광고명' })
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({ description: '구분' })
  @IsNotEmpty()
  readonly diff: string;

  @ApiProperty({ description: 'URL', required: false })
  @IsOptional()
  readonly url?: string;

  @ApiProperty({ description: '활성 여부' })
  @IsNotEmpty()
  readonly active: boolean;

  @ApiProperty({ description: '시작일', required: false })
  @IsOptional()
  @IsDateString()
  readonly startAt?: string;

  @ApiProperty({ description: '마감일', required: false })
  @IsOptional()
  @IsDateString()
  readonly endAt?: string;

  toEntity() {
    const entity = new Banner();
    entity.name = this.name;
    entity.diff = this.diff;
    entity.url = this.url ?? null; // 값 없으면 null 처리
    entity.active = this.active;
    entity.startAt = this.startAt ? new Date(this.startAt) : null;
    entity.endAt = this.endAt ? new Date(this.endAt) : null;

    return entity;
  }
}
