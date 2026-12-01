import { ApiProperty } from '@nestjs/swagger';
import { TermsTypeEnum } from '../../entities/terms.entity';

export class TermsResponseDto {
  @ApiProperty({ enum: TermsTypeEnum }) type: TermsTypeEnum;
  @ApiProperty() title: string;
  @ApiProperty() content: string;
}
