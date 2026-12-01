import { ApiProperty } from '@nestjs/swagger';
import { QuestionCategoryEnum } from '../../enum/question-category.enum';

export class QuestionListItemResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: QuestionCategoryEnum }) category: QuestionCategoryEnum;
  @ApiProperty() content: string;
  @ApiProperty({ type: [String] }) imageUrls: string[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() expiresAt: Date;
  @ApiProperty() isExpired: boolean;
  @ApiProperty() viewCount: number;
  @ApiProperty() answerCount: number;
  @ApiProperty() recipientCount: number;
  @ApiProperty({ description: '질문자가 고른 범위' }) degree: number;
  @ApiProperty({
    nullable: true,
    description: '질문자가 나에게 몇 촌인지 (받은 질문)',
  })
  myDegree: number | null;
  @ApiProperty() isAnsweredByMe: boolean;
  @ApiProperty() newAnswerCount: number;
}

export class AnswerResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() content: string;
  @ApiProperty({ description: '질문자 기준 답변자 촌수' }) degree: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() helpfulCount: number;
  @ApiProperty() isHelpfulByMe: boolean;
  @ApiProperty() isNew: boolean;
  @ApiProperty() isMine: boolean;
}

export class QuestionDetailResponseDto extends QuestionListItemResponseDto {
  @ApiProperty() isMine: boolean;
  @ApiProperty() canAnswer: boolean;
  @ApiProperty({ type: AnswerResponseDto, nullable: true })
  myAnswer: AnswerResponseDto | null;
  @ApiProperty({ nullable: true }) firstDegreeCount: number | null;
  @ApiProperty({ nullable: true }) secondDegreeCount: number | null;
}

export class CreateQuestionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() firstDegreeCount: number;
  @ApiProperty() secondDegreeCount: number;
  @ApiProperty() expiresAt: Date;
}
