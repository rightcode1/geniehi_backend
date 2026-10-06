import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateOrganizationRequestDto {
  @ApiProperty({ description: '단체명' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly name: string;

  @ApiProperty({ description: '계약 수 (등록 가능한 최대 사용자 수)' })
  @IsInt()
  @Min(1)
  @Max(1000000)
  readonly contractCount: number;

  @ApiProperty({ description: '단체 코드 (공백 없이 2~30자)' })
  @Transform(trim)
  @IsString()
  @Matches(/^\S{2,30}$/, {
    message: '단체 코드는 공백 없이 2~30자로 입력해주세요.',
  })
  readonly code: string;
}
