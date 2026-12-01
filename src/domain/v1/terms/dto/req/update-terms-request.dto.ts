import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { TermsTypeEnum } from '../../entities/terms.entity';

export class QueryTermsRequestDto {
  @ApiProperty({ enum: TermsTypeEnum })
  @IsEnum(TermsTypeEnum)
  readonly type: TermsTypeEnum;
}

export class UpdateTermsRequestDto extends QueryTermsRequestDto {
  @ApiProperty({ description: '약관 내용' })
  @IsString()
  @IsNotEmpty()
  readonly content: string;
}
