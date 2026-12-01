import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class CreateAnswerRequestDto {
  @ApiProperty({ description: '내용 (1~1000자)' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Length(1, 1000, { message: '답변은 1~1000자로 적어주세요.' })
  readonly content: string;
}
