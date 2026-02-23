import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { Area } from '../../entities/area.entity';

export class CreateAreaRequestDto {
  @ApiProperty({ description: '시' })
  @IsNotEmpty()
  @IsString()
  readonly si: string;

  @ApiProperty({ description: '구' })
  @IsNotEmpty()
  @IsString()
  readonly gu: string;

  @ApiProperty({ description: '동', required: false })
  @IsOptional()
  @IsString()
  readonly dong?: string;

  @ApiProperty({ description: '주소' })
  @IsNotEmpty()
  @IsString()
  readonly address: string;

  @ApiProperty({ description: '위도' })
  @IsNotEmpty()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly latitude: number;

  @ApiProperty({ description: '경도' })
  @IsNotEmpty()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly longitude: number;

  toEntity() {
    return new Area({
      si: this.si,
      gu: this.gu,
      dong: this.dong,
      address: this.address,
      latitude: this.latitude,
      longitude: this.longitude,
    });
  }
}
