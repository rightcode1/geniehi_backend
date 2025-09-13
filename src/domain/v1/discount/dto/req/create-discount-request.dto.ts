import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber } from 'class-validator';
import { Discount } from '../../entities/discount.entity';

export class CreateDiscountRequestDto {
  @ApiProperty({ description: '업체 고유키' })
  @IsNumber()
  readonly companyId: number;

  @ApiProperty({ description: '1차 카테고리 리스트' })
  @IsArray()
  @IsNotEmpty()
  readonly category1: string[];

  @ApiProperty({ description: '2차 카테고리 리스트' })
  @IsArray()
  @IsNotEmpty()
  readonly category2: string[];

  @ApiProperty({ description: '할인명' })
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({ description: '할인 설명' })
  @IsNotEmpty()
  readonly description: string;

  @ApiProperty({ description: '정가' })
  @IsNumber()
  readonly price: number;

  @ApiProperty({ description: '할인가' })
  @IsNumber()
  readonly discountPrice: number;

  @ApiProperty({ description: 'URL' })
  @IsNotEmpty()
  readonly url: string;

  toEntity() {
    const entity = new Discount();
    entity.companyId = this.companyId;
    entity.category1 = this.category1;
    entity.category2 = this.category2;
    entity.name = this.name;
    entity.description = this.description;
    entity.price = this.price;
    entity.discountPrice = this.discountPrice;
    entity.url = this.url;

    return entity;
  }
}
