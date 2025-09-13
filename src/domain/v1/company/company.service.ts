import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import {
  Between,
  Brackets,
  FindOptionsWhere,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import dayjs from 'dayjs';
import { Braket } from 'aws-sdk';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async create(requestDto: CreateCompanyRequestDto) {
    const userEntity = await this.userRepository.findOne({
      where: { id: requestDto.userId },
    });

    if (!userEntity) {
      throw new NotFoundException(
        `해당하는 유저를 찾을 수 없습니다. userId=${requestDto.userId}`,
      );
    }

    const entity = await this.companyRepository.save(requestDto.toEntity());

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllCompanyRequestDto) {
    const queryBuilder = this.companyRepository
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
      .orderBy('id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.companyRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateCompanyRequestDto) {
    const entity = await this.companyRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    await this.companyRepository.update(id, requestDto);
    await entity.reload();

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.companyRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    await entity.softRemove({ reload: true });

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
