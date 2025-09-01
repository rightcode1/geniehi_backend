import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNoticeRequestDto } from './dto/req/create-notice-request.dto';
import { UpdateNoticeRequestDto } from './dto/req/update-notice-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Notice } from './entities/notice.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { NoticeResponseDto } from './dto/res/notice-response.dto';
import { QueryNoticeRequestDto } from './dto/req/query-notice-request.dto';

@Injectable()
export class NoticeService {
  constructor(
    @InjectRepository(Notice)
    private readonly noticeRepository: Repository<Notice>,
  ) {}

  async create(requestDto: CreateNoticeRequestDto) {
    const entity = await this.noticeRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(NoticeResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryNoticeRequestDto) {
    const [entities, totalCount] = await this.noticeRepository.findAndCount({
      order: {
        createdAt: 'desc',
      },
      ...queries.getPagingProps(),
    });
    return new ResponseDto(
      plainToInstance(NoticeResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.noticeRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(NoticeResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateNoticeRequestDto) {
    const entity = await this.noticeRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
    }

    await entity.update(requestDto);

    return new ResponseDto(
      plainToInstance(NoticeResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.noticeRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
    }

    await entity.softRemove();

    return new ResponseDto(
      plainToInstance(NoticeResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
