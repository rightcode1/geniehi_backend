import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { NotificationService } from '../notification/notification.service';
import { NotificationTypeEnum } from '../notification/entities/notification.entity';
import { Inquiry } from './entities/inquiry.entity';
import {
  CreateInquiryRequestDto,
  QueryInquiryAdminRequestDto,
  QueryInquiryRequestDto,
  ReplyInquiryRequestDto,
} from './dto/req/inquiry-request.dto';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';

@Injectable()
export class InquiryService {
  constructor(
    @InjectRepository(Inquiry)
    private readonly inquiryRepository: Repository<Inquiry>,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    userId: number,
    requestDto: CreateInquiryRequestDto,
    files: Express.MulterS3.File[] = [],
  ) {
    const entity = await this.inquiryRepository.save(
      this.inquiryRepository.create({
        userId,
        content: requestDto.content,
        imageUrls: files.map((f) => f.location),
      }),
    );
    return new ResponseDto(InquiryResponseDto.from(entity));
  }

  async findMine(userId: number, queries: QueryInquiryRequestDto) {
    const [entities, totalCount] = await this.inquiryRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      ...queries.getPagingProps(),
    });
    return new ResponseDto(
      entities.map((e) => InquiryResponseDto.from(e)),
      queries.getMeta(totalCount),
    );
  }

  async findMineOne(userId: number, id: number) {
    const entity = await this.inquiryRepository.findOneBy({ id, userId });
    if (!entity) throw new NotFoundException('문의를 찾을 수 없어요.');
    return new ResponseDto(InquiryResponseDto.from(entity));
  }

  async adminFindAll(queries: QueryInquiryAdminRequestDto) {
    const where =
      queries.status === 'WAITING'
        ? { repliedAt: IsNull() }
        : queries.status === 'DONE'
          ? { repliedAt: Not(IsNull()) }
          : {};
    const [entities, totalCount] = await this.inquiryRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      ...queries.getPagingProps(),
    });
    return new ResponseDto(
      entities.map((e) => ({
        ...InquiryResponseDto.from(e),
        userId: e.userId,
      })),
      queries.getMeta(totalCount),
    );
  }

  async adminReply(id: number, requestDto: ReplyInquiryRequestDto) {
    const entity = await this.inquiryRepository.findOneBy({ id });
    if (!entity) throw new NotFoundException('문의를 찾을 수 없어요.');

    entity.replyContent = requestDto.replyContent;
    entity.repliedAt = new Date();
    await this.inquiryRepository.save(entity);

    void this.notificationService.send({
      userIds: [entity.userId],
      type: NotificationTypeEnum.INQUIRY_REPLY,
      title: '문의에 답변이 등록됐어요',
      body: '마이 > 문의하기에서 확인해 주세요.',
      inquiryId: entity.id,
    });

    return new ResponseDto(InquiryResponseDto.from(entity));
  }
}
