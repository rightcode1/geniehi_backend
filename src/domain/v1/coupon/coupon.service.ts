import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { ResponseDto } from '../../../shared/dto/response.dto';
import { Company } from '../company/entities/company.entity';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  private statusOf(coupon: Coupon): '사용전' | '사용완료' | '기간 만료' {
    if (coupon.usedAt) return '사용완료';
    if (new Date(coupon.endAt).getTime() < Date.now()) return '기간 만료';
    return '사용전';
  }

  private toResponse(entity: Coupon) {
    return {
      ...entity,
      status: this.statusOf(entity),
    };
  }

  async create(dto: CreateCouponRequestDto) {
    if (dto.endAt < dto.startAt) {
      throw new BadRequestException('마감일은 시작일 이후여야 합니다.');
    }

    const company = await this.companyRepository.findOneBy({ id: dto.companyId });
    if (!company) {
      throw new NotFoundException(`업체를 찾을 수 없습니다. companyId=${dto.companyId}`);
    }

    const saved = await this.couponRepository.save(dto.toEntity());
    const entity = await this.couponRepository.findOne({
      where: { id: saved.id },
      relations: { company: true },
    });

    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(entity!), {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(query: QueryCouponRequestDto) {
    const { skip, take } = query.getPagingProps();
    const qb = this.couponRepository
      .createQueryBuilder('coupon')
      .leftJoinAndSelect('coupon.company', 'company')
      .skip(skip)
      .take(take)
      .orderBy('coupon.id', 'DESC');

    if (query.companyId) {
      qb.andWhere('coupon.companyId = :companyId', { companyId: query.companyId });
    }

    if (query.search?.trim()) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('coupon.name LIKE :search', { search: `%${query.search}%` })
            .orWhere('company.name LIKE :search', { search: `%${query.search}%` });
        }),
      );
    }

    if (query.status === 'unused') {
      qb.andWhere('coupon.usedAt IS NULL').andWhere('coupon.endAt >= :now', {
        now: new Date(),
      });
    } else if (query.status === 'used') {
      qb.andWhere('coupon.usedAt IS NOT NULL');
    } else if (query.status === 'expired') {
      qb.andWhere('coupon.usedAt IS NULL').andWhere('coupon.endAt < :now', {
        now: new Date(),
      });
    }

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(
        CouponResponseDto,
        entities.map((entity) => this.toResponse(entity)),
        { excludeExtraneousValues: true },
      ),
      query.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.couponRepository.findOne({
      where: { id },
      relations: { company: true },
    });
    if (!entity) throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(entity), {
        excludeExtraneousValues: true,
      }),
    );
  }

  async use(id: number, companyId?: number) {
    const entity = await this.couponRepository.findOne({
      where: { id },
      relations: { company: true },
    });
    if (!entity) throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
    if (companyId && entity.companyId !== companyId) {
      throw new BadRequestException('해당 업체의 쿠폰이 아닙니다.');
    }
    if (entity.usedAt) throw new BadRequestException('이미 사용된 쿠폰입니다.');
    if (new Date(entity.endAt).getTime() < Date.now()) {
      throw new BadRequestException('기간이 만료된 쿠폰입니다.');
    }

    entity.usedAt = new Date();
    const saved = await this.couponRepository.save(entity);

    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(saved), {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.couponRepository.findOneBy({ id });
    if (!entity) throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
    await this.couponRepository.softRemove(entity);
    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(entity), {
        excludeExtraneousValues: true,
      }),
    );
  }
}
