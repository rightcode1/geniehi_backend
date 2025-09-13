import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Discount } from './entities/discount.entity';
import { Brackets, Repository } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
import dayjs from 'dayjs';

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}
  async create(requestDto: CreateDiscountRequestDto) {
    const companyEntity = await this.companyRepository.findOneBy({
      id: requestDto.companyId,
    });

    if (!companyEntity) {
      throw new NotFoundException(
        '해당하는 회사 정보가 없습니다. companyId=' + requestDto.companyId,
      );
    }

    const savedEntity = await this.discountRepository.save(
      requestDto.toEntity(),
    );

    const exEntity = await this.discountRepository.findOne({
      where: { id: savedEntity.id },
      relations: { company: true },
    });

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, exEntity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllDiscountRequestDto) {
    const queryBuilder = this.discountRepository
      .createQueryBuilder('discount')
      .innerJoin(Company, 'company', 'discount.companyId = company.id')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('discount.id', 'DESC');

    if (queries.companyId) {
      queryBuilder.andWhere('company.id = :companyId', {
        companyId: queries.companyId,
      });
    }

    if (queries.startDate && !queries.endDate) {
      queryBuilder.andWhere('discount.startDate >= :startDate', {
        startDate: queries.startDate,
      });
    } else if (!queries.startDate && queries.endDate) {
      queryBuilder.andWhere('discount.endDate <= :endDate', {
        endDate: dayjs(queries.endDate).endOf('day').toDate(),
      });
    } else if (queries.startDate && queries.endDate) {
      queryBuilder.andWhere(
        'discount.startDate BETWEEN :startDate AND :endDate',
        {
          startDate: queries.startDate,
          endDate: dayjs(queries.endDate).endOf('day').toDate(),
        },
      );
    }

    // if (queries.category1) {
    //   const category1List = queries.category1
    //     .split(',')
    //     .map((item) => item.trim());
    //   queryBuilder.andWhere('discount.category1 IN (:...category1List)', {
    //     category1List,
    //   });
    // }

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    return `This action returns a #${id} discount`;
  }

  async update(id: number, updateDiscountDto: UpdateDiscountRequestDto) {
    return `This action updates a #${id} discount`;
  }

  async remove(id: number) {
    return `This action removes a #${id} discount`;
  }
}
