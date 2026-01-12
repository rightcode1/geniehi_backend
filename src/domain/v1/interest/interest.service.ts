import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Interest } from './entities/interest.entity';
import { Brackets, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
import dayjs from 'dayjs';

@Injectable()
export class InterestService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,
  ) {}

  async create(userId: number, requestDto: CreateInterestRequestDto) {
    const entity = await this.interestRepository.save(
      requestDto.toEntity(userId),
    );
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllInterestRequestDto) {
    const qb = this.interestRepository
      .createQueryBuilder('interest')
      // 날짜 필터
      .where(
        new Brackets((and) => {
          if (queries.startDate && !queries.endDate) {
            and.where('interest.createdAt >= :startDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
            });
          } else if (!queries.startDate && queries.endDate) {
            and.where('interest.createdAt <= :endDate', {
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          } else if (queries.startDate && queries.endDate) {
            and.where('interest.createdAt BETWEEN :startDate AND :endDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          }
        }),
      );

    // token 필터 (요청에 token이 오면 해당 토큰의 관심만)
    if (queries.token) {
      qb.andWhere('interest.token = :token', { token: queries.token });
    }

    // category 필터
    if (queries.category) {
      qb.andWhere('interest.category = :category', {
        category: queries.category,
      });
    }

    // region 필터
    if (queries.region) {
      qb.andWhere('interest.region = :region', { region: queries.region });
    }

    // (선택) 검색어: 존재하는 컬럼에만 적용
    if (queries.search) {
      qb.andWhere(
        new Brackets((or) => {
          or.where('interest.category LIKE :search', {
            search: `%${queries.search}%`,
          }).orWhere('interest.region LIKE :search', {
            search: `%${queries.search}%`,
          });
        }),
      );
    }

    qb.orderBy('interest.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.interestRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateInterestRequestDto) {
    const entity = await this.interestRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    }

    await this.interestRepository.update(id, requestDto);
    await entity.reload();

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.interestRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    await entity.softRemove({ reload: true });

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
