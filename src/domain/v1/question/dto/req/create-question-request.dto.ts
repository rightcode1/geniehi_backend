import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsString, Length } from 'class-validator';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';

export class CreateQuestionRequestDto {
  @ApiProperty({ description: '내용 (1~500자)' })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Length(1, 500, { message: '질문은 1~500자로 적어주세요.' })
  readonly content: string;

  @ApiProperty({ enum: QuestionCategoryEnum })
  @IsEnum(QuestionCategoryEnum, { message: '카테고리를 선택해주세요.' })
  readonly category: QuestionCategoryEnum;

  @ApiProperty({ description: '전달 범위 1(1촌) | 2(2촌까지)', enum: [1, 2] })
  @Transform(({ value }: { value: unknown }) => Number(value))
  @IsIn([1, 2], { message: '전달 범위는 1 또는 2입니다.' })
  readonly degree: 1 | 2;
}
