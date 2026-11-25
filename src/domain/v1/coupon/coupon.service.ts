import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { ResponseDto } from '../../../shared/dto/response.dto';
import { Company } from '../company/entities/company.entity';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { CreateBulkCouponRequestDto } from './dto/req/create-bulk-coupon-request.dto';
import {
  COUPON_PRODUCTS,
  isCouponProductId,
  PURCHASED_COUPON_VALID_MONTHS,
  PurchaseCouponRequestDto,
} from './dto/req/purchase-coupon-request.dto';
import { CouponStatus } from './dto/res/coupon-response.dto';
import { SubscriptionPlatformEnum } from '../subscription/enum/subscription-platform.enum';
import { AppleStoreClient } from '../subscription/store/apple-store.client';
import { GooglePlayClient } from '../subscription/store/google-play.client';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    private readonly appleStoreClient: AppleStoreClient,
    private readonly googlePlayClient: GooglePlayClient,
  ) {}

  private statusOf(coupon: Coupon): CouponStatus {
    if (coupon.refundedAt) return '환불';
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

    const company = await this.companyRepository.findOneBy({
      id: dto.companyId,
    });
    if (!company) {
      throw new NotFoundException(
        `업체를 찾을 수 없습니다. companyId=${dto.companyId}`,
      );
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

  /**
   * 같은 쿠폰을 여러 업체에 한 번에 발급한다. (업체마다 1장)
   * 하나라도 없는 업체가 있으면 아무것도 발급하지 않는다.
   */
  async createBulk(dto: CreateBulkCouponRequestDto) {
    if (dto.endAt < dto.startAt) {
      throw new BadRequestException('마감일은 시작일 이후여야 합니다.');
    }

    const companyIds = [...new Set(dto.companyIds.map(Number))];
    const companies = await this.companyRepository.find({
      select: { id: true },
      where: { id: In(companyIds) },
    });
    const found = new Set(companies.map((c) => c.id));
    const missing = companyIds.filter((id) => !found.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(
        `업체를 찾을 수 없습니다. companyId=${missing.join(',')}`,
      );
    }

    const entities = companyIds.map((companyId) =>
      Object.assign(new CreateCouponRequestDto(), {
        companyId,
        name: dto.name,
        type: dto.type,
        startAt: dto.startAt,
        endAt: dto.endAt,
      }).toEntity(),
    );

    // 전부 발급되거나 전부 실패하도록 트랜잭션으로 저장한다.
    await this.couponRepository.manager.transaction(async (manager) => {
      await manager.getRepository(Coupon).save(entities, { chunk: 200 });
    });

    return new ResponseDto({ count: entities.length });
  }

  /**
   * 인앱 결제 완료 후 반경 쿠폰 발급.
   * 스토어(애플/구글)에 결제를 직접 조회해 확인한 뒤 발급한다. 상품/금액은 스토어 기준이다.
   * 같은 거래로 다시 요청하면 새로 만들지 않고 이미 발급한 쿠폰을 돌려준다.
   */
  async purchase(userId: number, dto: PurchaseCouponRequestDto) {
    const verified =
      dto.platform === SubscriptionPlatformEnum.IOS
        ? await this.appleStoreClient.getProductPurchase(dto.transactionId!)
        : await this.googlePlayClient.getProductPurchase(
            dto.productId!,
            dto.purchaseToken!,
          );
    if (!isCouponProductId(verified.productId)) {
      throw new BadRequestException('쿠폰 상품이 아닙니다.');
    }

    const existing = await this.couponRepository.findOne({
      where: { purchaseId: verified.transactionKey },
      relations: { company: true },
    });
    if (existing) {
      if (existing.userId !== userId) {
        throw new BadRequestException('이미 처리된 결제입니다.');
      }
      return new ResponseDto(
        plainToInstance(CouponResponseDto, this.toResponse(existing), {
          excludeExtraneousValues: true,
        }),
      );
    }

    const company = dto.companyId
      ? await this.companyRepository.findOneBy({ id: dto.companyId, userId })
      : await this.companyRepository.findOne({
          where: { userId },
          order: { id: 'ASC' },
        });
    if (!company) {
      throw new BadRequestException(
        '쿠폰을 받을 내 업체가 없습니다. 업체를 먼저 등록해주세요.',
      );
    }

    const product = COUPON_PRODUCTS[verified.productId];
    const startAt = new Date();
    const endAt = new Date(startAt);
    endAt.setMonth(endAt.getMonth() + PURCHASED_COUPON_VALID_MONTHS);

    const saved = await this.couponRepository.save(
      this.couponRepository.create({
        companyId: company.id,
        name: `${product.distanceKm}km 반경 쿠폰`,
        type: `${product.distanceKm}km`,
        distanceKm: product.distanceKm,
        isNationwide: false,
        startAt,
        endAt,
        userId,
        price: product.price,
        productId: verified.productId,
        purchaseId: verified.transactionKey,
        platform: dto.platform,
        environment: verified.environment,
      }),
    );
    saved.company = company;

    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(saved), {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** 내 업체들의 쿠폰 (구매/관리자 발급 모두) */
  async findMine(userId: number, query: QueryCouponRequestDto) {
    const companies = await this.companyRepository.find({
      where: { userId },
      select: { id: true },
    });
    if (companies.length === 0) {
      return new ResponseDto([], query.getMeta(0));
    }
    const companyIds = companies.map((c) => c.id);
    if (query.companyId && !companyIds.includes(Number(query.companyId))) {
      throw new BadRequestException('내 업체가 아닙니다.');
    }
    return this.findAll(query, query.companyId ? undefined : companyIds);
  }

  async findAll(query: QueryCouponRequestDto, companyIds?: number[]) {
    const { skip, take } = query.getPagingProps();
    const qb = this.couponRepository
      .createQueryBuilder('coupon')
      .leftJoinAndSelect('coupon.company', 'company')
      .skip(skip)
      .take(take)
      .orderBy('coupon.id', 'DESC');

    if (query.companyId) {
      qb.andWhere('coupon.companyId = :companyId', {
        companyId: query.companyId,
      });
    } else if (companyIds) {
      qb.andWhere('coupon.companyId IN (:...companyIds)', { companyIds });
    }

    if (query.search?.trim()) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('coupon.name LIKE :search', { search: `%${query.search}%` })
            .orWhere('company.name LIKE :search', {
              search: `%${query.search}%`,
            });
        }),
      );
    }

    if (query.status === 'unused') {
      qb.andWhere('coupon.usedAt IS NULL')
        .andWhere('coupon.refundedAt IS NULL')
        .andWhere('coupon.endAt >= :now', { now: new Date() });
    } else if (query.status === 'used') {
      qb.andWhere('coupon.usedAt IS NOT NULL');
    } else if (query.status === 'expired') {
      qb.andWhere('coupon.usedAt IS NULL')
        .andWhere('coupon.refundedAt IS NULL')
        .andWhere('coupon.endAt < :now', { now: new Date() });
    } else if (query.status === 'refunded') {
      qb.andWhere('coupon.refundedAt IS NOT NULL');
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
    if (!entity)
      throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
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
    if (!entity)
      throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
    if (companyId && entity.companyId !== companyId) {
      throw new BadRequestException('해당 업체의 쿠폰이 아닙니다.');
    }
    if (entity.refundedAt) {
      throw new BadRequestException('환불된 쿠폰입니다.');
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
    if (!entity)
      throw new NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
    await this.couponRepository.softRemove(entity);
    return new ResponseDto(
      plainToInstance(CouponResponseDto, this.toResponse(entity), {
        excludeExtraneousValues: true,
      }),
    );
  }
}
