import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class SendPushRequestDto {
  @ApiProperty({ description: '푸시 제목', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: '푸시 메시지' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ description: '단일 토큰', required: false })
  @IsString()
  @IsOptional()
  token?: string;

  @ApiProperty({ description: '추가 데이터', required: false })
  @IsObject()
  @IsOptional()
  data?: Record<string, string>;
}
