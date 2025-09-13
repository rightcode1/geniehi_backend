import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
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

  toEntity() {
    const entity = new Company();

    entity.userId = this.userId;
    entity.category = this.category;
    entity.name = this.name;
    entity.description = this.description;
    entity.address = this.address;
    entity.addressDetail = this.addressDetail;
    entity.latitude = this.latitude;
    entity.longitude = this.longitude;
    entity.tel = this.tel;

    return entity;
  }
}
