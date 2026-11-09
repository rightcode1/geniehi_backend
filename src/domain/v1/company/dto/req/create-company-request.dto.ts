import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Company } from '../../entities/company.entity';

export class CreateCompanyRequestDto {
  @ApiProperty({ description: '유저 고유키' })
  @IsNumber()
  readonly userId: number;

  @ApiProperty({ description: '카테고리명' })
  @IsString()
  @IsNotEmpty()
  readonly category: string;

  @ApiProperty({ description: '업체명' })
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({ description: '업체 설명' })
  @IsString()
  @IsNotEmpty()
  readonly description: string;

  @ApiProperty({ description: '업체 주소' })
  @IsString()
  @IsNotEmpty()
  readonly address: string;

  @ApiProperty({ description: '업체 상세 주소' })
  @IsString()
  @IsNotEmpty()
  readonly addressDetail: string;

  @ApiProperty({ description: '대표자명', required: false })
  @IsString()
  @IsOptional()
  readonly ownerName?: string;

  @ApiProperty({ description: '위도' })
  @IsNumber()
  readonly latitude: number;

  @ApiProperty({ description: '경도' })
  @IsNumber()
  readonly longitude: number;

  @ApiProperty({ description: '전화번호' })
  @IsString()
  @IsNotEmpty()
  readonly tel: string;

  @ApiProperty({ description: '활성화 여부', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  readonly active?: boolean;

  @ApiProperty({ description: '버튼 타입(RESERVE/INFO)', required: false })
  @IsString()
  @IsOptional()
  readonly actionButtonType?: string;

  @ApiProperty({ description: '버튼 URL', required: false })
  @IsString()
  @IsOptional()
  readonly actionButtonUrl?: string;

  toEntity() {
    const entity = new Company();

    entity.userId = this.userId;
    entity.category = this.category;
    entity.name = this.name;
    entity.description = this.description;
    entity.address = this.address;
    entity.addressDetail = this.addressDetail;
    entity.ownerName = this.ownerName ?? '';
    entity.latitude = this.latitude;
    entity.longitude = this.longitude;
    entity.tel = this.tel;
    entity.active = this.active ?? false;
    entity.actionButtonType = this.actionButtonType;
    entity.actionButtonUrl = this.actionButtonUrl;

    return entity;
  }
}
