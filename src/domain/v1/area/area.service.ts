import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Area } from './entities/area.entity';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { QueryAreaNearRequestDto } from './dto/req/query-area-near-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { AreaResponseDto } from './dto/res/area-response.dto';

@Injectable()
export class AreaService {
  constructor(
    @InjectRepository(Area)
    private readonly areaRepository: Repository<Area>,
  ) {}

  private _distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private _extractDongFromAddress(address?: string) {
    const parts = (address ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length < 3) return '';
    return parts[2];
  }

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
    const where: { si?: string; gu?: string; dong?: string } = {};

    if (queries.si) where.si = queries.si;
    if (queries.gu) where.gu = queries.gu;
    if (queries.dong) where.dong = queries.dong;

    const [entities, totalCount] = await this.areaRepository.findAndCount({
      where,
      order: { si: 'asc', gu: 'asc', dong: 'asc' },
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

  async findNearby(
    queries: QueryAreaNearRequestDto,
  ): Promise<ResponseDto<AreaResponseDto[]>> {
    const take = Math.min(Math.max(queries.limit ?? 50, 1), 100);
    const unit = queries.unit === 'gu' ? 'gu' : 'dong';

    const entities = await this.areaRepository.find();

    type Bucket = {
      id: number;
      si: string;
      gu: string;
      dong: string;
      address: string;
      sumLat: number;
      sumLng: number;
      count: number;
    };

    const buckets = new Map<string, Bucket>();

    for (const a of entities) {
      const si = (a.si ?? '').trim();
      const gu = (a.gu ?? '').trim();
      const dong = ((a.dong ?? '').trim() || this._extractDongFromAddress(a.address)).trim();

      if (!si || !gu) continue;

      const key = unit === 'dong' ? `${si}|${gu}|${dong}` : `${si}|${gu}`;
      const cur = buckets.get(key);

      if (!cur) {
        buckets.set(key, {
          id: a.id,
          si,
          gu,
          dong,
          address: a.address,
          sumLat: a.latitude,
          sumLng: a.longitude,
          count: 1,
        });
        continue;
      }

      cur.sumLat += a.latitude;
      cur.sumLng += a.longitude;
      cur.count += 1;
    }

    const rows = Array.from(buckets.values())
      .map((b) => {
        const latitude = b.sumLat / b.count;
        const longitude = b.sumLng / b.count;
        const distance = this._distanceKm(
          queries.latitude,
          queries.longitude,
          latitude,
          longitude,
        );

        return {
          id: b.id,
          si: b.si,
          gu: b.gu,
          dong: b.dong,
          address: b.address,
          latitude,
          longitude,
          distance,
        };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, take)
      .map(({ distance, ...rest }) => rest);

    return new ResponseDto(
      plainToInstance(AreaResponseDto, rows, {
        excludeExtraneousValues: true,
      }),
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
