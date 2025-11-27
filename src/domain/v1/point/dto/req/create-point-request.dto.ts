import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Point } from '../../entities/point.entity';

export class CreatePointRequestDto {
  @ApiProperty({ description: '유저 id' })
  @IsInt()
  readonly userId: number;

  @ApiProperty({ description: '제목' })
  @IsString()
  @IsNotEmpty()
  readonly title: string;

  @ApiProperty({ description: '하트 수' })
  @IsInt()
  readonly heartCount: number;

  @ApiProperty({ description: '결제 금액' })
  @IsInt()
  @IsOptional()
  readonly price: number;

  @ApiProperty({ description: '상태' })
  @IsString()
  readonly status: string;

  toEntity() {
    const entity = new Point();

    entity.userId = this.userId;
    entity.title = this.title;
    entity.heartCount = this.heartCount;
    entity.price = this.price;
    entity.status = this.status;

    return entity;
  }
}
