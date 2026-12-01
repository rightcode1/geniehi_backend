import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { User } from '../user/entities/user.entity';
import { NotificationToken } from './entities/notification-token.entity';
import {
  Notification,
  NotificationTypeEnum,
} from './entities/notification.entity';
import { RegisterTokenRequestDto } from './dto/req/register-token-request.dto';
import { QueryNotificationRequestDto } from './dto/req/query-notification-request.dto';
import { NotificationResponseDto } from './dto/res/notification-response.dto';

export type SendNotificationParams = {
  userIds: number[];
  type: NotificationTypeEnum;
  title: string;
  body: string;
  questionId?: number;
  inquiryId?: number;
  noticeId?: number;
};

/** 알림 종류별로 푸시 여부를 결정하는 유저 설정 컬럼 */
const PUSH_SETTING: Record<NotificationTypeEnum, keyof User> = {
  NEW_QUESTION: 'pushNewQuestion',
  NEW_ANSWER: 'pushNewAnswer',
  INQUIRY_REPLY: 'pushService',
  NOTICE: 'pushService',
};

const INSERT_CHUNK = 1000;

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(NotificationToken)
    private readonly tokenRepository: Repository<NotificationToken>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly firebaseAdminService: FirebaseAdminService,
  ) {}

  /** 기기 토큰을 내 계정에 등록한다. 다른 계정에 묶여 있던 토큰이면 옮긴다. */
  async registerToken(userId: number, requestDto: RegisterTokenRequestDto) {
    await this.tokenRepository.upsert(
      {
        userId,
        token: requestDto.token,
        platform: requestDto.platform ?? null,
      },
      { conflictPaths: ['token'] },
    );
    return new ResponseDto();
  }

  async removeToken(userId: number, token: string) {
    await this.tokenRepository.delete({ userId, token });
    return new ResponseDto();
  }

  async findAll(userId: number, queries: QueryNotificationRequestDto) {
    const [entities, totalCount] =
      await this.notificationRepository.findAndCount({
        where: { userId },
        order: { createdAt: 'DESC', id: 'DESC' },
        ...queries.getPagingProps(),
      });
    return new ResponseDto(
      entities.map((e) => NotificationResponseDto.from(e)),
      queries.getMeta(totalCount),
    );
  }

  async unreadCount(userId: number) {
    const count = await this.notificationRepository.countBy({
      userId,
      readAt: IsNull(),
    });
    return new ResponseDto({ count });
  }

  async readAll(userId: number) {
    await this.notificationRepository.update(
      { userId, readAt: IsNull() },
      { readAt: new Date() },
    );
    return new ResponseDto();
  }

  async readOne(userId: number, id: number) {
    const result = await this.notificationRepository.update(
      { id, userId },
      { readAt: new Date() },
    );
    if (!result.affected) {
      throw new NotFoundException('알림을 찾을 수 없어요.');
    }
    return new ResponseDto();
  }

  /**
   * 알림함에 쌓고, 해당 알림 설정을 켠 유저에게 푸시를 보낸다.
   * 호출한 쪽의 흐름을 막지 않도록 실패는 로그만 남긴다.
   */
  async send(params: SendNotificationParams): Promise<void> {
    const userIds = [...new Set(params.userIds)];
    if (userIds.length === 0) return;

    try {
      for (let i = 0; i < userIds.length; i += INSERT_CHUNK) {
        await this.notificationRepository.insert(
          userIds.slice(i, i + INSERT_CHUNK).map((userId) => ({
            userId,
            type: params.type,
            title: params.title,
            body: params.body,
            questionId: params.questionId ?? null,
            inquiryId: params.inquiryId ?? null,
            noticeId: params.noticeId ?? null,
          })),
        );
      }

      const settingColumn = PUSH_SETTING[params.type];
      const tokens = await this.tokenRepository
        .createQueryBuilder('t')
        .innerJoin(User, 'u', 'u.id = t.userId')
        .select('t.token', 'token')
        .where('t.userId IN (:...userIds)', { userIds })
        .andWhere('u.isActive = true')
        .andWhere(`u.${settingColumn} = true`)
        .getRawMany<{ token: string }>();

      if (tokens.length === 0) return;

      const data: Record<string, string> = { type: params.type };
      if (params.questionId) data.questionId = String(params.questionId);
      if (params.inquiryId) data.inquiryId = String(params.inquiryId);
      if (params.noticeId) data.noticeId = String(params.noticeId);

      await this.firebaseAdminService.appPush(
        params.body,
        tokens.map((t) => t.token),
        data,
        params.title,
      );
    } catch (err) {
      this.logger.error(`알림 전송 실패 type=${params.type}`, err as Error);
    }
  }

  /** 활성 유저 전체에게 보낸다. (공지) */
  async sendToAll(params: Omit<SendNotificationParams, 'userIds'>) {
    const users = await this.userRepository.find({
      select: { id: true },
      where: { isActive: true },
    });
    await this.send({ ...params, userIds: users.map((u) => u.id) });
  }

  /** 탈퇴 등으로 유저의 토큰을 모두 지운다. */
  async removeAllTokens(userIds: number[]) {
    if (userIds.length === 0) return;
    await this.tokenRepository.delete({ userId: In(userIds) });
  }
}
