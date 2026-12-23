import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthPublic,
  AuthRoles,
  AuthUser,
} from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { QuestionService } from './question.service';
import { CreateQuestionRequestDto } from './dto/req/create-question-request.dto';
import { CreateAnswerRequestDto } from './dto/req/create-answer-request.dto';
import {
  QueryAnswerRequestDto,
  QueryMyQuestionRequestDto,
  QueryQuestionRequestDto,
  QueryReceivedQuestionRequestDto,
} from './dto/req/query-question-request.dto';
import {
  AnswerResponseDto,
  CreateQuestionResponseDto,
  QuestionDetailResponseDto,
  QuestionListItemResponseDto,
} from './dto/res/question-response.dto';

export const MAX_QUESTION_IMAGES = 3;
export const MAX_ANSWER_IMAGES = 3;

@ApiTags('Question - 질문·답변')
@Controller('question')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @ApiOperation({ summary: '[PUBLIC] 카테고리 목록' })
  @AuthPublic()
  @Get('categories')
  categories() {
    return this.questionService.categories();
  }

  @ApiOperation({
    summary: '질문 보내기',
    description: 'multipart/form-data. images 는 최대 3장.',
  })
  @ApiConsumes('multipart/form-data')
  @CustomApiOkResponse(CreateQuestionResponseDto)
  @UseInterceptors(
    FilesInterceptor(
      'images',
      MAX_QUESTION_IMAGES,
      S3Utils.multerConfig('question/'),
    ),
  )
  @Post()
  create(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: CreateQuestionRequestDto,
    @UploadedFiles() files: Express.MulterS3.File[] = [],
  ) {
    return this.questionService.create(user.sub, requestDto, files);
  }

  @ApiOperation({
    summary: '[PUBLIC] 홈·검색 질문 목록 (동네 질문만)',
    description:
      '1촌·2촌 질문은 비공개라 나오지 않는다. 로그인 + 지역 설정 위치가 있으면 내 위치가 질문 반경 안인 것만 (내 질문 포함).',
  })
  @CustomApiOkResponse(QuestionListItemResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(
    @AuthUser() user: CustomJwtPayload | undefined,
    @Query() queries: QueryQuestionRequestDto,
  ) {
    return this.questionService.findAll(queries, user?.sub);
  }

  @ApiOperation({ summary: '[PUBLIC] 홈 배너 인기 동네 질문 3개' })
  @CustomApiOkResponse(QuestionListItemResponseDto, true)
  @AuthPublic()
  @Get('popular')
  popular(@AuthUser() user: CustomJwtPayload | undefined) {
    return this.questionService.popular(user?.sub);
  }

  @ApiOperation({
    summary: '받은 질문',
    description: 'meta.unansweredCount 에 미답변 수가 온다.',
  })
  @CustomApiOkResponse(QuestionListItemResponseDto, true)
  @Get('received')
  received(
    @AuthUser() user: CustomJwtPayload,
    @Query() queries: QueryReceivedQuestionRequestDto,
  ) {
    return this.questionService.received(user.sub, queries);
  }

  @ApiOperation({ summary: '내 질문' })
  @CustomApiOkResponse(QuestionListItemResponseDto, true)
  @Get('mine')
  mine(
    @AuthUser() user: CustomJwtPayload,
    @Query() queries: QueryMyQuestionRequestDto,
  ) {
    return this.questionService.mine(user.sub, queries);
  }

  @ApiOperation({ summary: '내 질문 통계 (보낸 질문, 받은 답변, 새 답변)' })
  @Get('mine/stats')
  mineStats(@AuthUser() user: CustomJwtPayload) {
    return this.questionService.mineStats(user.sub);
  }

  @ApiOperation({ summary: '[ADMIN] 질문 강제 삭제' })
  @AuthRoles(RoleEnum.ADMIN)
  @Delete('admin/:id')
  adminRemove(@Param('id', ParseIntPipe) id: number) {
    return this.questionService.adminRemove(id);
  }

  @ApiOperation({ summary: '내 답변 삭제' })
  @Delete('answers/:answerId')
  removeAnswer(
    @AuthUser() user: CustomJwtPayload,
    @Param('answerId', ParseIntPipe) answerId: number,
  ) {
    return this.questionService.removeAnswer(user.sub, answerId);
  }

  @ApiOperation({ summary: '도움돼요 토글' })
  @Post('answers/:answerId/helpful')
  toggleHelpful(
    @AuthUser() user: CustomJwtPayload,
    @Param('answerId', ParseIntPipe) answerId: number,
  ) {
    return this.questionService.toggleHelpful(user.sub, answerId);
  }

  @ApiOperation({
    summary: '[PUBLIC] 질문 상세 (조회수 +1)',
    description:
      '1촌·2촌 질문은 질문자와 전달받은 사람만 볼 수 있다 (그 밖에는 403).',
  })
  @CustomApiOkResponse(QuestionDetailResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(
    @AuthUser() user: CustomJwtPayload | undefined,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.questionService.findOne(id, user?.sub);
  }

  @ApiOperation({ summary: '내 질문 삭제' })
  @Delete(':id')
  remove(
    @AuthUser() user: CustomJwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.questionService.remove(user.sub, id);
  }

  @ApiOperation({
    summary: '[PUBLIC] 답변 목록',
    description: '질문자 본인이 조회하면 받은 답변을 모두 읽음 처리한다.',
  })
  @CustomApiOkResponse(AnswerResponseDto, true)
  @AuthPublic()
  @Get(':id/answers')
  findAnswers(
    @AuthUser() user: CustomJwtPayload | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Query() queries: QueryAnswerRequestDto,
  ) {
    return this.questionService.findAnswers(id, queries, user?.sub);
  }

  @ApiOperation({
    summary: '답변 쓰기',
    description:
      '전달받은 사람만. 동네 질문은 지역 설정 위치가 질문 반경 안인 사용자도 가능. ' +
      'multipart/form-data. images 는 최대 3장. (사진이 없으면 JSON 도 가능)',
  })
  @ApiConsumes('multipart/form-data', 'application/json')
  @CustomApiOkResponse(AnswerResponseDto)
  @UseInterceptors(
    FilesInterceptor(
      'images',
      MAX_ANSWER_IMAGES,
      // 버킷 정책이 question/ 아래만 공개하므로 그 안에 둔다.
      S3Utils.multerConfig('question/answer/'),
    ),
  )
  @Post(':id/answers')
  createAnswer(
    @AuthUser() user: CustomJwtPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: CreateAnswerRequestDto,
    @UploadedFiles() files: Express.MulterS3.File[] = [],
  ) {
    return this.questionService.createAnswer(user.sub, id, requestDto, files);
  }
}
