import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateInterestChoiceRequestDto {
  @ApiProperty({ description: '선택 여부' })
  @IsBoolean()
  @IsNotEmpty()
  readonly isChoice: boolean;
}
