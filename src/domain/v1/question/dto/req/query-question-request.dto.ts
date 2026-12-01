import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PageRequestDto } from '../../../../../shared/dto/page-request.dto';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';
import {
  AnswerSortEnum,
  MyQuestionStatusEnum,
  ReceivedQuestionStatusEnum,
} from '../../enum/question-status.enum';

export class QueryQuestionRequestDto extends PageRequestDto {
  @ApiProperty({ enum: QuestionCategoryEnum, required: false })
  @IsOptional()
  @IsEnum(QuestionCategoryEnum)
  readonly category?: QuestionCategoryEnum;

  @ApiProperty({ description: '내용 검색어', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  readonly keyword?: string;
}

export class QueryReceivedQuestionRequestDto extends QueryQuestionRequestDto {
  @ApiProperty({ enum: ReceivedQuestionStatusEnum, required: false })
  @IsOptional()
  @IsEnum(ReceivedQuestionStatusEnum)
  readonly status?: ReceivedQuestionStatusEnum;
}

export class QueryMyQuestionRequestDto extends PageRequestDto {
  @ApiProperty({ enum: MyQuestionStatusEnum, required: false })
  @IsOptional()
  @IsEnum(MyQuestionStatusEnum)
  readonly status?: MyQuestionStatusEnum;
}

export class QueryAnswerRequestDto extends PageRequestDto {
  @ApiProperty({ enum: AnswerSortEnum, required: false })
  @IsOptional()
  @IsEnum(AnswerSortEnum)
  readonly sort?: AnswerSortEnum;
}
