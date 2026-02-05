import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateInquiryRequestDto } from './dto/req/create-inquiry-request.dto';
import { UpdateInquiryRequestDto } from './dto/req/update-inquiry-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';
import { QueryFindAllInquiryRequestDto } from './dto/req/query-find-all-inquiry-request.dto';
import dayjs from 'dayjs';
import { Inquiry } from './entities/inquiry.entity';
import { NotificationTokenService } from '../notification-token/notification-token.service';

@Injectable()
export class InquiryService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Inquiry)
    private readonly inquiryRepository: Repository<Inquiry>,
    private readonly notificationTokenService: NotificationTokenService,
  ) {}

  async create(requestDto: CreateInquiryRequestDto) {
    const entity = await this.inquiryRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(InquiryResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllInquiryRequestDto) {
    const qb = this.inquiryRepository
      .createQueryBuilder('inquiry')
      // 날짜 필터
      .where(
        new Brackets((and) => {
          if (queries.startDate && !queries.endDate) {
            and.where('inquiry.createdAt >= :startDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
            });
          } else if (!queries.startDate && queries.endDate) {
            and.where('inquiry.createdAt <= :endDate', {
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          } else if (queries.startDate && queries.endDate) {
            and.where('inquiry.createdAt BETWEEN :startDate AND :endDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          }
        }),
      );

    // token 필터 (요청에 token이 오면 해당 토큰의 관심만)
    if (queries.token) {
      qb.andWhere('inquiry.token = :token', { token: queries.token });
    }

    // (선택) 검색어: 존재하는 컬럼에만 적용
    if (queries.search) {
      qb.andWhere(
        new Brackets((or) => {
          or.where('inquiry.category LIKE :search', {
            search: `%${queries.search}%`,
          }).orWhere('inquiry.region LIKE :search', {
            search: `%${queries.search}%`,
          });
        }),
      );
    }

    qb.orderBy('inquiry.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(InquiryResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.inquiryRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(InquiryResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateInquiryRequestDto) {
    const entity = await this.inquiryRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    }

    const wasReplied = !!entity.replyContent;

    await this.inquiryRepository.update(id, requestDto);
    await entity.reload();

    const isRepliedNow = !!entity.replyContent;

    if (!wasReplied && isRepliedNow && entity.token) {
      const message = '1:1 문의 답변이 작성되었습니다.';
      const body = entity.replyTitle || entity.title || '문의 답변을 확인해주세요.';
      await this.notificationTokenService.sendServicePush({
        token: entity.token,
        title: message,
        message: body,
        data: {
          clickAction: 'inquiryDetail',
          inquiryId: String(entity.id),
          type: 'inquiry',
        },
      });
    }

    return new ResponseDto(
      plainToInstance(InquiryResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.inquiryRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    await entity.softRemove({ reload: true });

    return new ResponseDto(
      plainToInstance(InquiryResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
