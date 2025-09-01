import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class QueryUserSignOutRequestDto {
  @ApiProperty({ description: '알림 토큰', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  token: string;
}
