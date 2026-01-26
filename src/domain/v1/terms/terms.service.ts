import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Terms } from './entities/terms.entity';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

@Injectable()
export class TermsService {
  constructor(
    @InjectRepository(Terms)
    private readonly termsRepository: Repository<Terms>,
  ) {}

  async get() {
    const list = await this.termsRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    const entity = list[0];

    if (!entity) {
      return new ResponseDto(
        plainToInstance(TermsResponseDto, { id: 0, content: '' }, {
          excludeExtraneousValues: true,
        }),
      );
    }

    return new ResponseDto(
      plainToInstance(TermsResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(dto: UpdateTermsRequestDto) {
    const list = await this.termsRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    let entity = list[0];

    if (!entity) {
      entity = this.termsRepository.create({ content: dto.content });
      const saved = await this.termsRepository.save(entity);
      return new ResponseDto(
        plainToInstance(TermsResponseDto, saved, {
          excludeExtraneousValues: true,
        }),
      );
    }

    entity.content = dto.content;
    await this.termsRepository.save(entity);

    return new ResponseDto(
      plainToInstance(TermsResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
