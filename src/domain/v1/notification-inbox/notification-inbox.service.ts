import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { In, IsNull, LessThan, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import dayjs from 'dayjs';
import {
  NotificationInbox,
  NotificationInboxCategory,
} from './entities/notification-inbox.entity';
import { NotificationToken } from '../notification-token/entities/notification-token.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import {
  NotificationInboxResponseDto,
  NotificationInboxUnreadCountResponseDto,
} from './dto/res/notification-inbox-response.dto';

/** 알림함 보관 기간 */
const RETENTION_DAYS = 90;
/** 목록 조회 최대 건수 */
const LIST_LIMIT = 100;
/** 한 번에 insert 할 행 수 */
const INSERT_CHUNK = 1000;

@Injectable()
export class NotificationInboxService {
  private readonly logger = new Logger(NotificationInboxService.name);

  constructor(
    @InjectRepository(NotificationInbox)
    private readonly inboxRepository: Repository<NotificationInbox>,
    @InjectRepository(NotificationToken)
    private readonly tokenRepository: Repository<NotificationToken>,
  ) {}

  /**
   * 푸시 대상 토큰마다 알림함에 한 건씩 저장한다.
   * 알림함 저장이 실패해도 푸시 발송은 막지 않도록 예외를 삼킨다.
   */
  async recordForTokens(
    tokens: string[],
    params: {
      category: NotificationInboxCategory;
      title?: string;
      body: string;
      data?: Record<string, string> | null;
    },
  ): Promise<void> {
    const uniqueTokens = [...new Set(tokens.filter(Boolean))];
    if (uniqueTokens.length === 0) return;

    try {
      for (let i = 0; i < uniqueTokens.length; i += INSERT_CHUNK) {
        const chunk = uniqueTokens.slice(i, i + INSERT_CHUNK);
        const owners = await this.tokenRepository.find({
          select: { token: true, userId: true },
          where: { token: In(chunk) },
        });
        const userIdByToken = new Map(owners.map((o) => [o.token, o.userId]));

        await this.inboxRepository.insert(
          chunk.map((token) => ({
            token,
            userId: userIdByToken.get(token) ?? null,
            category: params.category,
            title: (params.title ?? '').slice(0, 200),
            body: (params.body ?? '').slice(0, 1000),
            data: params.data ?? null,
            readAt: null,
          })),
        );
      }
    } catch (e) {
      this.logger.error(`알림함 저장 실패: ${(e as Error).message}`);
    }
  }

  /** 기기 토큰이 바뀌었을 때 이전 토큰의 알림을 새 토큰으로 옮긴다. */
  async migrateToken(previousToken: string | undefined, token: string) {
    if (!previousToken || previousToken === token) return;
    await this.inboxRepository.update({ token: previousToken }, { token });
  }

  async findAll(token: string) {
    const entities = await this.inboxRepository.find({
      where: { token },
      order: { id: 'DESC' },
      take: LIST_LIMIT,
    });

    const mapped = entities.map((e) =>
      plainToInstance(
        NotificationInboxResponseDto,
        { ...e, read: e.readAt != null },
        { excludeExtraneousValues: true },
      ),
    );
    return new ResponseDto(mapped);
  }

  async unreadCount(token: string) {
    const count = await this.inboxRepository.count({
      where: { token, readAt: IsNull() },
    });
    return new ResponseDto(
      plainToInstance(
        NotificationInboxUnreadCountResponseDto,
        { count },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async readAll(token: string) {
    await this.inboxRepository.update(
      { token, readAt: IsNull() },
      { readAt: new Date() },
    );
    return new ResponseDto();
  }

  async remove(token: string, id: number) {
    const result = await this.inboxRepository.softDelete({ id, token });
    if (!result.affected) {
      throw new NotFoundException('알림을 찾을 수 없습니다.');
    }
    return new ResponseDto();
  }

  async clear(token: string) {
    await this.inboxRepository.softDelete({ token });
    return new ResponseDto();
  }

  /** 보관 기간이 지난 알림을 삭제한다. (매일 새벽 4시) */
  @Cron(CronExpression.EVERY_DAY_AT_4AM, { timeZone: 'Asia/Seoul' })
  async purgeExpired() {
    const result = await this.inboxRepository.delete({
      createdAt: LessThan(dayjs().subtract(RETENTION_DAYS, 'day').toDate()),
    });
    if (result.affected) {
      this.logger.log(`보관 기간이 지난 알림 ${result.affected}건 삭제`);
    }
  }
}
