// src/domain/v1/template/dto/req/create-template-request.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsInt,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Template } from '../../entities/template.entity';

export class CreateTemplateRequestDto {
  @ApiProperty({ description: '우선순위', example: 0 })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  readonly priority?: number = 0;

  @ApiProperty({ description: '제목' })
  @IsString()
  @IsNotEmpty()
  readonly title: string;

  @ApiProperty({ description: '구분', example: 'TODAY' })
  @IsString()
  @IsNotEmpty()
  readonly diff: string;

  @ApiProperty({ description: '위도', example: 37.5665 })
  @Type(() => Number)
  @IsNumber()
  readonly latitude: number;

  @ApiProperty({ description: '경도', example: 126.978 })
  @Type(() => Number)
  @IsNumber()
  readonly longitude: number;

  @ApiProperty({ description: '제한거리(m)', example: 400 })
  @Type(() => Number)
  @IsNumber()
  readonly distance: number;

  @ApiPropertyOptional({
    description: '활성 여부',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  readonly active?: boolean = true;

  /** ✅ 선택 할인 ID 배열 */
  @ApiPropertyOptional({
    type: [Number],
    description: '템플릿에 연결할 할인 ID 배열',
  })
  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  readonly discountIds?: number[];

  toEntity() {
    const entity = new Template();
    entity.priority = this.priority ?? 0;
    entity.title = this.title;
    entity.diff = this.diff;
    entity.latitude = this.latitude;
    entity.longitude = this.longitude;
    entity.distance = this.distance;
    entity.active = this.active ?? true;
    return entity;
  }
}
