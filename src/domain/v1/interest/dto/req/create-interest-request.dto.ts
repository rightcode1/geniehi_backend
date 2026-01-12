import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { Interest } from '../../entities/interest.entity';

export class CreateInterestRequestDto {
  @ApiProperty({ description: '유저 토큰(레거시)', required: false })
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

  // ✅ userId를 외부에서 주입받아 세팅
  toEntity(userId: number) {
    const entity = new Interest();

    entity.userId = userId;          // ✅ 핵심
    entity.token = this.token;       // 레거시 유지 시
    entity.category = this.category;
    entity.region = this.region;
    entity.isChoice = this.isChoice;

    return entity;
  }
}
