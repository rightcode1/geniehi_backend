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

  async create(requestDto: CreateInterestRequestDto) {
    const entity = await this.interestRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllInterestRequestDto) {
    const queryBuilder = this.interestRepository
      .createQueryBuilder('company')
      // 날짜 필터링
      .where(
        new Brackets((qb) => {
          if (queries.startDate && !queries.endDate) {
            qb.where('company.createdAt >= :startDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
            });
          } else if (!queries.startDate && queries.endDate) {
            qb.where('company.createdAt <= :endDate', {
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          } else if (queries.startDate && queries.endDate) {
            qb.where('company.createdAt BETWEEN :startDate AND :endDate', {
              startDate: dayjs(queries.startDate).startOf('day').toDate(),
              endDate: dayjs(queries.endDate).endOf('day').toDate(),
            });
          }
        }),
      )
      // 검색 필터링
      .andWhere(
        new Brackets((qb) => {
          if (queries.search) {
            qb.where('company.name LIKE :search', {
              search: `%${queries.search}%`,
            })
              .orWhere('company.description LIKE :search', {
                search: `%${queries.search}%`,
              })
              .orWhere('company.address LIKE :search', {
                search: `%${queries.search}%`,
              });
          }
        }),
      )
      .andWhere(
        new Brackets((qb) => {
          // 카테고리 필터링
          if (queries.category) {
            qb.where('company.category = :category', {
              category: queries.category,
            });
          }
        }),
      )
      .orderBy('company.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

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
