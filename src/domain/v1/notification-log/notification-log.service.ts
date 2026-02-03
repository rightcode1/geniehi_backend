import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import dayjs from 'dayjs';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { NotificationLog } from './entities/notification-log.entity';
import { QueryNotificationLogRequestDto } from './dto/req/query-notification-log-request.dto';
import { NotificationLogResponseDto } from './dto/res/notification-log-response.dto';

@Injectable()
export class NotificationLogService {
  constructor(
    @InjectRepository(NotificationLog)
    private readonly notificationLogRepository: Repository<NotificationLog>,
  ) {}

  async findAll(queries: QueryNotificationLogRequestDto) {
    const qb = this.notificationLogRepository
      .createQueryBuilder('log')
      .where(
        new Brackets((and) => {
          if (queries.startDate && !queries.endDate) {
            and.where('log.createdAt >= :startDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
            });
          } else if (!queries.startDate && queries.endDate) {
            and.where('log.createdAt <= :endDate', {
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          } else if (queries.startDate && queries.endDate) {
            and.where('log.createdAt BETWEEN :startDate AND :endDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          }
        }),
      );

    if (queries.search) {
      qb.andWhere(
        new Brackets((or) => {
          or.where('log.message LIKE :search', {
            search: `%${queries.search}%`,
          });
        }),
      );
    }

    qb.orderBy('log.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await qb.getManyAndCount();

    const mapped = entities.map((e) =>
      plainToInstance(
        NotificationLogResponseDto,
        {
          ...e,
          count: e.successCount,
        },
        { excludeExtraneousValues: true },
      ),
    );

    return new ResponseDto(mapped, queries.getMeta(totalCount));
  }
}
