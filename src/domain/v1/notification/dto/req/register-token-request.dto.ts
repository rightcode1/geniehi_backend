import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterTokenRequestDto {
  @ApiProperty({ description: 'FCM 토큰' })
  @IsString()
  @IsNotEmpty()
  readonly token: string;

  @ApiProperty({ description: 'ios | android', required: false })
  @IsOptional()
  @IsIn(['ios', 'android'])
  readonly platform?: string;
}

export class RemoveTokenRequestDto {
  @ApiProperty({ description: 'FCM 토큰' })
  @IsString()
  @IsNotEmpty()
  readonly token: string;
}
