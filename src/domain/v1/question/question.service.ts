import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Brackets,
  DataSource,
  EntityManager,
  In,
  QueryFailedError,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CommonUtils } from '../../../shared/utils/common.utils';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { User } from '../user/entities/user.entity';
import { haversineKmSql, NetworkService } from '../contact/network.service';
import { MapService } from '../map/map.service';
import { NotificationService } from '../notification/notification.service';
import { NotificationTypeEnum } from '../notification/entities/notification.entity';
import { Question } from './entities/question.entity';
import { QuestionRecipient } from './entities/question-recipient.entity';
import { Answer } from './entities/answer.entity';
import { AnswerHelpful } from './entities/answer-helpful.entity';
import {
  QUESTION_CATEGORY_NAMES,
  QuestionCategoryEnum,
} from './enum/question-category.enum';
import {
  LOCAL_DEFAULT_RADIUS_KM,
  LOCAL_DEGREE,
  QuestionScopeEnum,
} from './enum/question-scope.enum';
import {
  AnswerSortEnum,
  MyQuestionStatusEnum,
  QUESTION_ANSWER_HOURS,
  ReceivedQuestionStatusEnum,
} from './enum/question-status.enum';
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

const INSERT_CHUNK = 1000;
const POPULAR_LIMIT = 3;
const PREVIEW_LENGTH = 40;
const LOCAL_DISTANCE_SQL = haversineKmSql(
  'q.latitude',
  'q.longitude',
  ':viewerLat',
  ':viewerLng',
);
const ANSWERED_BY_ME_SQL =
  'EXISTS (SELECT 1 FROM answer a WHERE a."questionId" = q.id AND a."userId" = :uid)';

type RecipientPlan = {
  members: { userId: number; degree: number }[];
  location: {
    latitude: number;
    longitude: number;
    radiusKm: number;
    name: string | null;
  } | null;
};

type ListExtras = {
  myDegree?: number | null;
  isAnsweredByMe?: boolean;
  newAnswerCount?: number;
};

@Injectable()
export class QuestionService {
  private readonly logger = new Logger(QuestionService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,
    @InjectRepository(QuestionRecipient)
    private readonly recipientRepository: Repository<QuestionRecipient>,
    @InjectRepository(Answer)
    private readonly answerRepository: Repository<Answer>,
    @InjectRepository(AnswerHelpful)
    private readonly helpfulRepository: Repository<AnswerHelpful>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly networkService: NetworkService,
    private readonly notificationService: NotificationService,
    private readonly mapService: MapService,
  ) {}

  categories() {
    return new ResponseDto(
      Object.values(QuestionCategoryEnum).map((value) => ({
        value,
        name: QUESTION_CATEGORY_NAMES[value],
      })),
    );
  }

  /* ------------------------------------------------------------------ */
  /* 질문                                                                 */
  /* ------------------------------------------------------------------ */

  async create(
    userId: number,
    requestDto: CreateQuestionRequestDto,
    files: Express.MulterS3.File[] = [],
  ) {
    const imageUrls = files.map((f) => f.location);

    try {
      const isLocal = requestDto.scope === QuestionScopeEnum.LOCAL;
      const recipients: RecipientPlan = isLocal
        ? await this.findLocalRecipients(userId, requestDto)
        : await this.findNetworkRecipients(userId, requestDto.degree ?? 1);

      // 받을 사람이 없어도 질문은 등록한다. (전달 0명, 홈 목록에는 노출)
      const firstDegreeCount = recipients.members.filter(
        (m) => m.degree === 1,
      ).length;
      const secondDegreeCount = recipients.members.filter(
        (m) => m.degree === 2,
      ).length;
      const localCount = recipients.members.filter(
        (m) => m.degree === LOCAL_DEGREE,
      ).length;
      const expiresAt = new Date(
        Date.now() + QUESTION_ANSWER_HOURS * 60 * 60 * 1000,
      );

      const question = await this.dataSource.transaction(async (manager) => {
        const saved = await manager.save(
          manager.create(Question, {
            userId,
            category: requestDto.category,
            content: requestDto.content,
            imageUrls,
            scope: isLocal
              ? QuestionScopeEnum.LOCAL
              : QuestionScopeEnum.NETWORK,
            degree: isLocal ? LOCAL_DEGREE : (requestDto.degree ?? 1),
            latitude: recipients.location?.latitude ?? null,
            longitude: recipients.location?.longitude ?? null,
            locationName: recipients.location?.name ?? null,
            radiusKm: recipients.location?.radiusKm ?? null,
            expiresAt,
            firstDegreeCount,
            secondDegreeCount,
            localCount,
          }),
        );
        const members = recipients.members;
        for (let i = 0; i < members.length; i += INSERT_CHUNK) {
          await manager.insert(
            QuestionRecipient,
            members.slice(i, i + INSERT_CHUNK).map((m) => ({
              questionId: saved.id,
              userId: m.userId,
              degree: m.degree,
            })),
          );
        }
        return saved;
      });

      void this.notificationService.send({
        userIds: recipients.members.map((m) => m.userId),
        type: NotificationTypeEnum.NEW_QUESTION,
        title: isLocal ? '근처에서 도움을 요청했어요' : '새 질문이 도착했어요',
        body:
          isLocal && question.locationName
            ? `[${shortLocation(question.locationName)}] ${preview(question.content)}`
            : preview(question.content),
        questionId: question.id,
      });

      const response: CreateQuestionResponseDto = {
        id: question.id,
        firstDegreeCount,
        secondDegreeCount,
        localCount,
        locationName: question.locationName,
        expiresAt: question.expiresAt,
      };
      return new ResponseDto(response);
    } catch (err) {
      await this.deleteImages(imageUrls);
      throw err;
    }
  }

  /**
   * 홈·검색: 동네 질문만, 최신순. (1촌·2촌 질문은 비공개라 받은 질문·내 질문에서만 보인다)
   * 로그인 사용자의 지역 설정 위치가 있으면 그 위치가 반경 안에 드는 질문(과 내 질문)만.
   */
  async findAll(queries: QueryQuestionRequestDto, viewerId?: number) {
    const qb = this.questionRepository.createQueryBuilder('q');
    this.applyCategoryAndKeyword(qb, queries);
    await this.applyPublicLocalScope(qb, viewerId);
    qb.orderBy('q.createdAt', 'DESC')
      .addOrderBy('q.id', 'DESC')
      .skip(queries.getSkip())
      .take(queries.getLimit());

    const [entities, totalCount] = await qb.getManyAndCount();
    return new ResponseDto(
      entities.map((e) => toListItem(e)),
      queries.getMeta(totalCount),
    );
  }

  /** 홈 배너: 답변 받는 중인 동네 질문 조회수 상위 3개, 없으면 최근 7일 상위 3개 */
  async popular(viewerId?: number) {
    const now = new Date();
    const base = async () => {
      const qb = this.questionRepository.createQueryBuilder('q');
      await this.applyPublicLocalScope(qb, viewerId);
      return qb
        .orderBy('q.viewCount', 'DESC')
        .addOrderBy('q.createdAt', 'DESC');
    };

    let entities = await (await base())
      .andWhere('q.expiresAt > :now', { now })
      .take(POPULAR_LIMIT)
      .getMany();

    if (entities.length === 0) {
      entities = await (
        await base()
      )
        .andWhere('q.createdAt > :since', {
          since: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        })
        .take(POPULAR_LIMIT)
        .getMany();
    }

    return new ResponseDto(entities.map((e) => toListItem(e)));
  }

  /** 받은 질문 */
  async received(userId: number, queries: QueryReceivedQuestionRequestDto) {
    const now = new Date();
    const status = queries.status ?? ReceivedQuestionStatusEnum.ALL;

    const qb = this.receivedBaseQuery(userId);
    this.applyCategoryAndKeyword(qb, queries);
    this.applyReceivedStatus(qb, status, now);
    qb.orderBy('q.createdAt', 'DESC')
      .addOrderBy('q.id', 'DESC')
      .skip(queries.getSkip())
      .take(queries.getLimit());

    const unansweredQb = this.receivedBaseQuery(userId);
    this.applyReceivedStatus(
      unansweredQb,
      ReceivedQuestionStatusEnum.UNANSWERED,
      now,
    );

    const [[entities, totalCount], unansweredCount] = await Promise.all([
      qb.getManyAndCount(),
      unansweredQb.getCount(),
    ]);

    const ids = entities.map((e) => e.id);
    const [recipients, myAnswers] = ids.length
      ? await Promise.all([
          this.recipientRepository.findBy({ userId, questionId: In(ids) }),
          this.answerRepository.find({
            select: { questionId: true },
            where: { userId, questionId: In(ids) },
          }),
        ])
      : [[], []];
    const degreeByQuestion = new Map(
      recipients.map((r) => [r.questionId, r.degree]),
    );
    const answered = new Set(myAnswers.map((a) => a.questionId));

    return new ResponseDto(
      entities.map((e) =>
        toListItem(e, {
          myDegree: degreeByQuestion.get(e.id) ?? null,
          isAnsweredByMe: answered.has(e.id),
        }),
      ),
      queries.getMeta(totalCount, { unansweredCount }),
    );
  }

  /** 내 질문 */
  async mine(userId: number, queries: QueryMyQuestionRequestDto) {
    const now = new Date();
    const qb = this.questionRepository
      .createQueryBuilder('q')
      .where('q.userId = :userId', { userId });

    if (queries.status === MyQuestionStatusEnum.ACTIVE) {
      qb.andWhere('q.expiresAt > :now', { now });
    } else if (queries.status === MyQuestionStatusEnum.CLOSED) {
      qb.andWhere('q.expiresAt <= :now', { now });
    }

    qb.orderBy('q.createdAt', 'DESC')
      .addOrderBy('q.id', 'DESC')
      .skip(queries.getSkip())
      .take(queries.getLimit());

    const [entities, totalCount] = await qb.getManyAndCount();
    const newCounts = await this.newAnswerCounts(entities.map((e) => e.id));

    return new ResponseDto(
      entities.map((e) =>
        toListItem(e, { newAnswerCount: newCounts.get(e.id) ?? 0 }),
      ),
      queries.getMeta(totalCount),
    );
  }

  async mineStats(userId: number) {
    const [questionCount, sum, newAnswerCount] = await Promise.all([
      this.questionRepository.countBy({ userId }),
      this.questionRepository.sum('answerCount', { userId }),
      this.answerRepository
        .createQueryBuilder('a')
        .innerJoin(Question, 'q', 'q.id = a.questionId')
        .where('q.userId = :userId', { userId })
        .andWhere('a.isReadByAsker = false')
        .getCount(),
    ]);
    return new ResponseDto({
      questionCount,
      answerCount: sum ?? 0,
      newAnswerCount,
    });
  }

  async findOne(id: number, viewerId?: number) {
    const question = await this.findQuestionOrFail(id);
    const isMine = viewerId === question.userId;
    await this.assertCanView(question, viewerId);

    if (!isMine) {
      await this.questionRepository.increment({ id }, 'viewCount', 1);
      question.viewCount += 1;
    }

    const [recipient, myAnswer] = viewerId
      ? await Promise.all([
          this.recipientRepository.findOneBy({
            questionId: id,
            userId: viewerId,
          }),
          this.answerRepository.findOneBy({ questionId: id, userId: viewerId }),
        ])
      : [null, null];

    const canAnswer =
      !isMine &&
      myAnswer == null &&
      !question.isExpired() &&
      (recipient != null ||
        (viewerId != null && (await this.isLocalNeighbor(question, viewerId))));

    const myAnswerDto = myAnswer
      ? toAnswer(myAnswer, {
          viewerId,
          isAsker: false,
          helpful: await this.isHelpfulByMe(myAnswer.id, viewerId),
        })
      : null;

    const detail: QuestionDetailResponseDto = {
      ...toListItem(question, {
        myDegree: recipient?.degree ?? null,
        isAnsweredByMe: myAnswer != null,
      }),
      isMine,
      canAnswer,
      myAnswer: myAnswerDto,
      firstDegreeCount: isMine ? question.firstDegreeCount : null,
      secondDegreeCount: isMine ? question.secondDegreeCount : null,
      localCount: isMine ? question.localCount : null,
    };
    return new ResponseDto(detail);
  }

  async remove(userId: number, id: number) {
    const question = await this.findQuestionOrFail(id);
    if (question.userId !== userId) {
      throw new ForbiddenException('내 질문만 지울 수 있어요.');
    }
    await this.deleteQuestionWithImages(question);
    return new ResponseDto();
  }

  async adminRemove(id: number) {
    await this.deleteQuestionWithImages(await this.findQuestionOrFail(id));
    return new ResponseDto();
  }

  /** 질문을 지운다. 답변은 함께 지워지므로(CASCADE) 답변 사진도 S3 에서 지운다. */
  private async deleteQuestionWithImages(question: Question) {
    const answers = await this.answerRepository.find({
      select: { id: true, imageUrls: true },
      where: { questionId: question.id },
    });
    await this.questionRepository.delete({ id: question.id });
    await this.deleteImages([
      ...question.imageUrls,
      ...answers.flatMap((a) => a.imageUrls),
    ]);
  }

  /* ------------------------------------------------------------------ */
  /* 답변                                                                 */
  /* ------------------------------------------------------------------ */

  async findAnswers(
    questionId: number,
    queries: QueryAnswerRequestDto,
    viewerId?: number,
  ) {
    const question = await this.findQuestionOrFail(questionId);
    const isAsker = viewerId === question.userId;
    await this.assertCanView(question, viewerId);

    const order =
      queries.sort === AnswerSortEnum.HELPFUL
        ? { helpfulCount: 'DESC' as const, createdAt: 'DESC' as const }
        : { createdAt: 'DESC' as const };

    const [entities, totalCount] = await this.answerRepository.findAndCount({
      where: { questionId },
      order: { ...order, id: 'DESC' },
      ...queries.getPagingProps(),
    });

    const helpfulIds = new Set<number>();
    if (viewerId && entities.length) {
      const rows = await this.helpfulRepository.find({
        select: { answerId: true },
        where: { userId: viewerId, answerId: In(entities.map((e) => e.id)) },
      });
      rows.forEach((r) => helpfulIds.add(r.answerId));
    }

    const result = entities.map((e) =>
      toAnswer(e, { viewerId, isAsker, helpful: helpfulIds.has(e.id) }),
    );

    if (isAsker) {
      await this.answerRepository.update(
        { questionId, isReadByAsker: false },
        { isReadByAsker: true },
      );
    }

    return new ResponseDto(result, queries.getMeta(totalCount));
  }

  async createAnswer(
    userId: number,
    questionId: number,
    requestDto: CreateAnswerRequestDto,
    files: Express.MulterS3.File[] = [],
  ) {
    const imageUrls = files.map((f) => f.location);
    try {
      return await this.saveAnswer(userId, questionId, requestDto, imageUrls);
    } catch (err) {
      await this.deleteImages(imageUrls);
      throw err;
    }
  }

  private async saveAnswer(
    userId: number,
    questionId: number,
    requestDto: CreateAnswerRequestDto,
    imageUrls: string[],
  ) {
    const question = await this.findQuestionOrFail(questionId);
    const recipient = await this.recipientRepository.findOneBy({
      questionId,
      userId,
    });
    // 동네 질문은 질문 후에 동네로 지역을 설정한 사람도 답변할 수 있다.
    const canAnswer =
      question.userId !== userId &&
      (recipient != null || (await this.isLocalNeighbor(question, userId)));
    if (!canAnswer) {
      throw new ForbiddenException(
        question.isLocal
          ? '질문한 동네 근처의 지니 사용자만 답변할 수 있어요.'
          : '이 질문에 답변할 수 없어요.',
      );
    }
    if (question.isExpired()) {
      throw new BadRequestException('답변 시간이 끝난 질문이에요.');
    }

    let answer: Answer;
    try {
      answer = await this.dataSource.transaction(async (manager) => {
        const saved = await manager.save(
          manager.create(Answer, {
            questionId,
            userId,
            content: requestDto.content,
            imageUrls,
            degree: recipient?.degree ?? LOCAL_DEGREE,
          }),
        );
        if (!recipient) {
          // 받은 질문 목록에서도 보이도록 수신자로 넣는다.
          await manager
            .createQueryBuilder()
            .insert()
            .into(QuestionRecipient)
            .values({ questionId, userId, degree: LOCAL_DEGREE })
            .orIgnore()
            .execute();
        }
        await manager.increment(Question, { id: questionId }, 'answerCount', 1);
        return saved;
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException('이미 답변한 질문이에요.');
      }
      throw err;
    }

    void this.notificationService.send({
      userIds: [question.userId],
      type: NotificationTypeEnum.NEW_ANSWER,
      title: '내 질문에 새 답변이 달렸어요',
      body: preview(question.content),
      questionId,
    });

    return new ResponseDto(
      toAnswer(answer, { viewerId: userId, isAsker: false, helpful: false }),
    );
  }

  async removeAnswer(userId: number, answerId: number) {
    const answer = await this.answerRepository.findOneBy({ id: answerId });
    if (!answer) throw new NotFoundException('답변을 찾을 수 없어요.');
    if (answer.userId !== userId) {
      throw new ForbiddenException('내 답변만 지울 수 있어요.');
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(Answer, { id: answerId });
      await decrementAnswerCount(manager, [answer.questionId]);
    });
    await this.deleteImages(answer.imageUrls);
    return new ResponseDto();
  }

  async toggleHelpful(userId: number, answerId: number) {
    const answer = await this.answerRepository.findOneBy({ id: answerId });
    if (!answer) throw new NotFoundException('답변을 찾을 수 없어요.');
    if (answer.userId === userId) {
      throw new BadRequestException('내 답변에는 누를 수 없어요.');
    }
    await this.assertCanView(
      await this.findQuestionOrFail(answer.questionId),
      userId,
    );

    const isHelpfulByMe = await this.dataSource.transaction(async (manager) => {
      const removed = await manager.delete(AnswerHelpful, { answerId, userId });
      if (removed.affected) {
        await manager.query(
          `UPDATE answer SET "helpfulCount" = GREATEST("helpfulCount" - 1, 0) WHERE id = $1`,
          [answerId],
        );
        return false;
      }
      await manager
        .createQueryBuilder()
        .insert()
        .into(AnswerHelpful)
        .values({ answerId, userId })
        .orIgnore()
        .execute();
      await manager.increment(Answer, { id: answerId }, 'helpfulCount', 1);
      return true;
    });

    const { helpfulCount } = await this.answerRepository.findOneByOrFail({
      id: answerId,
    });
    return new ResponseDto({ helpfulCount, isHelpfulByMe });
  }

  /* ------------------------------------------------------------------ */
  /* 사용자 데이터 (데이터 관리, 탈퇴)                                        */
  /* ------------------------------------------------------------------ */

  async countUserData(userId: number) {
    const [questionCount, answerCount] = await Promise.all([
      this.questionRepository.countBy({ userId }),
      this.answerRepository.countBy({ userId }),
    ]);
    return { questionCount, answerCount };
  }

  /**
   * 내가 보낸 질문(달린 답변 포함)과 내가 쓴 답변을 모두 지운다.
   * includeHelpful=true 면 내가 누른 '도움돼요'도 지우고 숫자를 맞춘다. (탈퇴)
   */
  async deleteUserData(
    userId: number,
    options: { includeHelpful?: boolean } = {},
  ) {
    const myQuestions = await this.questionRepository.find({
      select: { id: true, imageUrls: true },
      where: { userId },
    });
    // 내가 쓴 답변과, 내 질문에 달려 함께 지워질 답변의 사진
    const answers = await this.answerRepository.find({
      select: { id: true, imageUrls: true },
      where: [{ userId }, { questionId: In(myQuestions.map((q) => q.id)) }],
    });

    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `UPDATE question q SET "answerCount" = GREATEST(q."answerCount" - 1, 0)
         FROM answer a WHERE a."questionId" = q.id AND a."userId" = $1`,
        [userId],
      );
      await manager.delete(Answer, { userId });

      if (options.includeHelpful) {
        await manager.query(
          `UPDATE answer an SET "helpfulCount" = GREATEST(an."helpfulCount" - 1, 0)
           FROM answer_helpful h WHERE h."answerId" = an.id AND h."userId" = $1`,
          [userId],
        );
        await manager.delete(AnswerHelpful, { userId });
      }

      await manager.delete(Question, { userId });
    });

    await this.deleteImages(
      [...myQuestions, ...answers].flatMap((e) => e.imageUrls),
    );
  }

  /* ------------------------------------------------------------------ */
  /* 내부                                                                 */
  /* ------------------------------------------------------------------ */

  private async findNetworkRecipients(
    userId: number,
    degree: 1 | 2,
  ): Promise<RecipientPlan> {
    const user = await this.userRepository.findOneByOrFail({ id: userId });
    let members = await this.networkService.findMembers(userId, degree);
    if (user.regionEnabled && user.latitude != null && user.longitude != null) {
      members = NetworkService.filterByRegion(members, {
        latitude: user.latitude,
        longitude: user.longitude,
        radiusKm: user.radiusKm,
      });
    }
    return {
      members: members.map((m) => ({ userId: m.userId, degree: m.degree })),
      location: null,
    };
  }

  /** 동네 질문: 질문 위치 반경 안에 지역을 설정한 사용자 (지인 여부 무관) */
  private async findLocalRecipients(
    userId: number,
    requestDto: CreateQuestionRequestDto,
  ): Promise<RecipientPlan> {
    const latitude = requestDto.latitude!;
    const longitude = requestDto.longitude!;
    const radiusKm = requestDto.radiusKm ?? LOCAL_DEFAULT_RADIUS_KM;

    const [userIds, name] = await Promise.all([
      this.networkService.findNearby(userId, { latitude, longitude, radiusKm }),
      this.mapService
        .reverseGeocode(latitude, longitude)
        .then((res) => res.data?.address ?? null)
        .catch(() => null),
    ]);
    return {
      members: userIds.map((id) => ({ userId: id, degree: LOCAL_DEGREE })),
      location: { latitude, longitude, radiusKm, name },
    };
  }

  /** 공개 목록(홈·검색·배너): 동네 질문만, 내 지역 위치가 있으면 반경 안의 것만 */
  private async applyPublicLocalScope(
    qb: SelectQueryBuilder<Question>,
    viewerId?: number,
  ) {
    qb.andWhere('q.scope = :localScope', {
      localScope: QuestionScopeEnum.LOCAL,
    });
    if (!viewerId) return;
    const viewer = await this.userRepository.findOneBy({ id: viewerId });
    if (viewer?.latitude == null || viewer.longitude == null) return;
    qb.andWhere(
      new Brackets((w) =>
        w
          .where('q.userId = :viewerId', { viewerId })
          .orWhere(`${LOCAL_DISTANCE_SQL} <= q.radiusKm`, {
            viewerLat: viewer.latitude,
            viewerLng: viewer.longitude,
          }),
      ),
    );
  }

  /** 1촌·2촌 질문은 비공개: 질문자와 전달받은 사람만 볼 수 있다. 동네 질문은 공개. */
  private async assertCanView(question: Question, viewerId?: number) {
    if (question.isLocal || viewerId === question.userId) return;
    const isRecipient =
      viewerId != null &&
      (await this.recipientRepository.existsBy({
        questionId: question.id,
        userId: viewerId,
      }));
    if (!isRecipient) {
      throw new ForbiddenException('질문을 전달받은 사람만 볼 수 있어요.');
    }
  }

  /** 동네 질문이고, 사용자의 지역 설정 위치가 질문 반경 안이며, 서로 차단하지 않았는지 */
  private async isLocalNeighbor(question: Question, userId: number) {
    if (
      !question.isLocal ||
      question.latitude == null ||
      question.longitude == null ||
      question.radiusKm == null
    ) {
      return false;
    }
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user?.isActive || user.latitude == null || user.longitude == null) {
      return false;
    }
    const distance = CommonUtils.calcDistance(
      question.latitude,
      question.longitude,
      user.latitude,
      user.longitude,
    );
    if (distance > question.radiusKm) return false;
    return !(await this.networkService.isBlockedBetween(
      question.userId,
      userId,
    ));
  }

  private async findQuestionOrFail(id: number) {
    const question = await this.questionRepository.findOneBy({ id });
    if (!question) throw new NotFoundException('질문을 찾을 수 없어요.');
    return question;
  }

  private receivedBaseQuery(userId: number) {
    return this.questionRepository
      .createQueryBuilder('q')
      .innerJoin(
        QuestionRecipient,
        'r',
        'r.questionId = q.id AND r.userId = :uid',
        { uid: userId },
      );
  }

  private applyReceivedStatus(
    qb: SelectQueryBuilder<Question>,
    status: ReceivedQuestionStatusEnum,
    now: Date,
  ) {
    switch (status) {
      case ReceivedQuestionStatusEnum.UNANSWERED:
        qb.andWhere('q.expiresAt > :now', { now }).andWhere(
          `NOT ${ANSWERED_BY_ME_SQL}`,
        );
        break;
      case ReceivedQuestionStatusEnum.ANSWERED:
        qb.andWhere(ANSWERED_BY_ME_SQL);
        break;
      case ReceivedQuestionStatusEnum.EXPIRED:
        qb.andWhere('q.expiresAt <= :now', { now }).andWhere(
          `NOT ${ANSWERED_BY_ME_SQL}`,
        );
        break;
      default:
        break;
    }
  }

  private applyCategoryAndKeyword(
    qb: SelectQueryBuilder<Question>,
    queries: {
      category?: QuestionCategoryEnum;
      keyword?: string;
      scope?: QuestionScopeEnum;
    },
  ) {
    if (queries.category) {
      qb.andWhere('q.category = :category', { category: queries.category });
    }
    if (queries.scope) {
      qb.andWhere('q.scope = :scope', { scope: queries.scope });
    }
    const keyword = queries.keyword?.trim();
    if (keyword) {
      const escaped = keyword.replace(/[\\%_]/g, (c) => `\\${c}`);
      qb.andWhere(
        new Brackets((w) =>
          w.where('q.content ILIKE :keyword', { keyword: `%${escaped}%` }),
        ),
      );
    }
  }

  private async newAnswerCounts(questionIds: number[]) {
    const map = new Map<number, number>();
    if (questionIds.length === 0) return map;
    const rows = await this.answerRepository
      .createQueryBuilder('a')
      .select('a.questionId', 'questionId')
      .addSelect('COUNT(*)', 'count')
      .where('a.questionId IN (:...questionIds)', { questionIds })
      .andWhere('a.isReadByAsker = false')
      .groupBy('a.questionId')
      .getRawMany<{ questionId: number; count: string }>();
    rows.forEach((r) => map.set(Number(r.questionId), Number(r.count)));
    return map;
  }

  private async isHelpfulByMe(answerId: number, viewerId?: number) {
    if (!viewerId) return false;
    return this.helpfulRepository.existsBy({ answerId, userId: viewerId });
  }

  private async deleteImages(urls: string[]) {
    const keys = urls
      .map((url) => {
        try {
          return decodeURIComponent(new URL(url).pathname.replace(/^\//, ''));
        } catch {
          return null;
        }
      })
      .filter((k): k is string => !!k);
    if (keys.length === 0) return;
    await S3Utils.deleteFiles(keys).catch((err) =>
      this.logger.warn(`S3 이미지 삭제 실패: ${String(err)}`),
    );
  }
}

/* ---------------------------------------------------------------------- */

/** '서울 강동구 암사동' → '암사동' */
function shortLocation(address: string) {
  const parts = address.split(' ').filter(Boolean);
  return parts[parts.length - 1] ?? address;
}

function preview(content: string) {
  const oneLine = content.replace(/\s+/g, ' ').trim();
  return oneLine.length > PREVIEW_LENGTH
    ? `${oneLine.slice(0, PREVIEW_LENGTH)}…`
    : oneLine;
}

function toListItem(
  q: Question,
  extras: ListExtras = {},
): QuestionListItemResponseDto {
  return {
    id: q.id,
    category: q.category,
    content: q.content,
    imageUrls: q.imageUrls ?? [],
    createdAt: q.createdAt,
    expiresAt: q.expiresAt,
    isExpired: q.isExpired(),
    viewCount: q.viewCount,
    answerCount: q.answerCount,
    recipientCount: q.recipientCount,
    scope: q.scope,
    degree: q.degree,
    locationName: q.locationName,
    radiusKm: q.radiusKm,
    myDegree: extras.myDegree ?? null,
    isAnsweredByMe: extras.isAnsweredByMe ?? false,
    newAnswerCount: extras.newAnswerCount ?? 0,
  };
}

function toAnswer(
  a: Answer,
  ctx: { viewerId?: number; isAsker: boolean; helpful: boolean },
): AnswerResponseDto {
  return {
    id: a.id,
    content: a.content,
    imageUrls: a.imageUrls,
    degree: a.degree,
    createdAt: a.createdAt,
    helpfulCount: a.helpfulCount,
    isHelpfulByMe: ctx.helpful,
    isNew: ctx.isAsker && !a.isReadByAsker,
    isMine: ctx.viewerId != null && a.userId === ctx.viewerId,
  };
}

async function decrementAnswerCount(manager: EntityManager, ids: number[]) {
  if (ids.length === 0) return;
  await manager.query(
    `UPDATE question SET "answerCount" = GREATEST("answerCount" - 1, 0) WHERE id = ANY($1)`,
    [ids],
  );
}

function isUniqueViolation(err: unknown) {
  return (
    err instanceof QueryFailedError &&
    (err.driverError as { code?: string } | undefined)?.code === '23505'
  );
}
