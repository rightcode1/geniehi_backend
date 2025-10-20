import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { Interest } from '../../entities/interest.entity';

export class CreateInterestRequestDto {
  @ApiProperty({ description: '유저 토큰' })
  @IsString()
  readonly token: string;

  @ApiProperty({ description: '선택 여부' })
  @IsBoolean()
  @IsNotEmpty()
  readonly isChoice: boolean;

  @ApiProperty({ description: '지역' })
  @IsString()
  @IsNotEmpty()
  readonly region: string;

  @ApiProperty({ description: '카테고리' })
  @IsString()
  @IsNotEmpty()
  readonly category: string;

  toEntity() {
    const entity = new Interest();

    entity.token = this.token;
    entity.category = this.category;
    entity.region = this.region;
    entity.isChoice = this.isChoice;

    return entity;
  }
}
