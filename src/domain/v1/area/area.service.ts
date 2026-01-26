import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Area } from './entities/area.entity';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { AreaResponseDto } from './dto/res/area-response.dto';

@Injectable()
export class AreaService {
  constructor(
    @InjectRepository(Area)
    private readonly areaRepository: Repository<Area>,
  ) {}

  async create(
    requestDto: CreateAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto>> {
    const saved = await this.areaRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(AreaResponseDto, saved, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(
    queries: QueryAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto[]>> {
    const { skip, take } = queries.getPagingProps();
    const [entities, totalCount] = await this.areaRepository.findAndCount({
      where: queries.si ? { si: queries.si } : {},
      order: { si: 'asc', gu: 'asc' },
      skip,
      take,
    });

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(
    id: number,
    requestDto: UpdateAreaRequestDto,
  ): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    await entity.update(requestDto);

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number): Promise<ResponseDto<AreaResponseDto>> {
    const entity = await this.areaRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당하는 지역이 없습니다. id=${id}`);
    }

    await entity.softRemove();

    return new ResponseDto(
      plainToInstance(AreaResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
