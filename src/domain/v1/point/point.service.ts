// src/modules/point/point.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import dayjs from 'dayjs';

import { User } from '../user/entities/user.entity';
import { Point } from './entities/point.entity';

import { CreatePointRequestDto } from './dto/req/create-point-request.dto';
import { UpdatePointRequestDto } from './dto/req/update-point-request.dto';
import { QueryFindAllPointRequestDto } from './dto/req/query-find-all-point-request.dto';

import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { PointResponseDto } from './dto/res/point-response.dto';

@Injectable()
export class PointService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Point)
    private readonly pointRepository: Repository<Point>,
  ) {}

  /**
   * 내부 헬퍼: 유저 존재 여부 체크
   */
  private async getUserOrThrow(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(
        `해당 유저를 찾을 수 없습니다. userId=${userId}`,
      );
    }

    return user;
  }

  /**
   * 포인트 등록
   */
  async create(requestDto: CreatePointRequestDto) {
    // 🔹 1. userId 검증
    await this.getUserOrThrow(requestDto.userId);

    // 🔹 2. 포인트 저장
    const entity = await this.pointRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(PointResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * 포인트 목록 조회
   * - 날짜 필터 (createdAt 기준)
   * - userId 필터
   * - 검색어: title 기준
   */
  async findAll(queries: QueryFindAllPointRequestDto) {
    const qb = this.pointRepository
      .createQueryBuilder('point')
      // (옵션) User 조인해서 나중에 필요하면 user 정보도 가져올 수 있게
      .leftJoin(User, 'user', 'user.id = point.userId')
      .where(
        new Brackets((and) => {
          if (queries.startDate && !queries.endDate) {
            and.where('point.createdAt >= :startDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
            });
          } else if (!queries.startDate && queries.endDate) {
            and.where('point.createdAt <= :endDate', {
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          } else if (queries.startDate && queries.endDate) {
            and.where('point.createdAt BETWEEN :startDate AND :endDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          }
        }),
      );

    // 🔹 userId 필터 (토큰 대신 userId 기반으로 보고 싶을 때)
    if (queries.userId) {
      qb.andWhere('point.userId = :userId', { userId: queries.userId });
    }

    // 🔹 검색어: 제목(title) 기준
    if (queries.search) {
      qb.andWhere('point.title LIKE :search', {
        search: `%${queries.search}%`,
      });
    }

    qb.orderBy('point.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(PointResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  /**
   * 포인트 단건 조회
   */
  async findOne(id: number) {
    const entity = await this.pointRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(PointResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * 포인트 수정
   */
  async update(id: number, requestDto: UpdatePointRequestDto) {
    const entity = await this.pointRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
    }

    // 🔹 userId가 넘어오면, 수정 시에도 유저 존재 확인
    if (requestDto.userId) {
      await this.getUserOrThrow(requestDto.userId);
    }

    await this.pointRepository.update(id, requestDto);
    await entity.reload();

    return new ResponseDto(
      plainToInstance(PointResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * 포인트 삭제(소프트 삭제)
   */
  async remove(id: number) {
    const entity = await this.pointRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
    }

    await entity.softRemove({ reload: true });

    return new ResponseDto(
      plainToInstance(PointResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
