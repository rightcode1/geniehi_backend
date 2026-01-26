import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateTermsRequestDto {
  @ApiProperty({ description: '이용약관 내용' })
  @IsString()
  @IsNotEmpty()
  readonly content: string;
}
