import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { Interest } from '../../entities/interest.entity';

export class CreateInterestRequestDto {
  @ApiProperty({ description: '기기/앱 토큰 (비회원 식별 키)' })
  @IsString()
  @IsNotEmpty()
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

  // ✅ userId는 선택(로그인 유저면 서비스에서 주입)
  toEntity(userId?: number) {
    const entity = new Interest();
    entity.userId = userId ?? null;
    entity.token = this.token;
    entity.category = this.category;
    entity.region = this.region;
    entity.isChoice = this.isChoice;
    return entity;
  }
}
