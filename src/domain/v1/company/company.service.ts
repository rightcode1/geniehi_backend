import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { Brackets, In, Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { QueryCompanyNearbyRequestDto } from './dto/req/query-company-nearby-request.dto';
import dayjs from 'dayjs';
import { CompanyImage } from './entities/company-image.entity';
import { Discount } from '../discount/entities/discount.entity';
import { DiscountStat } from '../discount/entities/discount-stat.entity';
import { CommonImageResponseDto } from '../../../shared/dto/common-image-response.dto';
import { MapService } from '../map/map.service';
import { Coupon } from '../coupon/entities/coupon.entity';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyImage)
    private readonly companyImageRepository: Repository<CompanyImage>,

    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(DiscountStat)
    private readonly discountStatRepository: Repository<DiscountStat>,
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    private readonly mapService: MapService,
  ) {}

  private async fillCoordinatesFromAddress<T extends { address?: string; latitude?: number; longitude?: number }>(
    payload: T,
    fallbackAddress?: string,
    force = false,
  ): Promise<T> {
    const address = payload.address?.trim() || fallbackAddress?.trim();
    const hasCoordinates =
      typeof payload.latitude === 'number' &&
      !Number.isNaN(payload.latitude) &&
      typeof payload.longitude === 'number' &&
      !Number.isNaN(payload.longitude);

    if (!address || (!force && hasCoordinates)) {
      return payload;
    }

    const geocode = await this.mapService.resolveGeocode(address);
    return {
      ...payload,
      latitude: geocode.latitude,
      longitude: geocode.longitude,
    };
  }

  private distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const radius = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return radius * c;
  }

  private async enrichCompanies(entities: Company[]) {
    const companyIds = entities.map((e) => e.id);
    const discountCountMap = new Map<number, number>();
    const couponCountMap = new Map<number, number>();
    const impressionCountMap = new Map<number, number>();
    const clickCountMap = new Map<number, number>();

    if (companyIds.length > 0) {
      const discountCounts = await this.discountRepository
        .createQueryBuilder('d')
        .select('d.companyId', 'companyId')
        .addSelect('COUNT(*)', 'cnt')
        .where('d.companyId IN (:...ids)', { ids: companyIds })
        .groupBy('d.companyId')
        .getRawMany<{ companyId: string; cnt: string }>();

      for (const r of discountCounts) {
        discountCountMap.set(Number(r.companyId), Number(r.cnt));
      }

      const couponCounts = await this.couponRepository
        .createQueryBuilder('c')
        .select('c.companyId', 'companyId')
        .addSelect('COUNT(*)', 'cnt')
        .where('c.companyId IN (:...ids)', { ids: companyIds })
        .groupBy('c.companyId')
        .getRawMany<{ companyId: string; cnt: string }>();

      for (const r of couponCounts) {
        couponCountMap.set(Number(r.companyId), Number(r.cnt));
      }

      const statRows = await this.discountStatRepository
        .createQueryBuilder('s')
        .innerJoin(Discount, 'd', 'd.id = s.discountId')
        .select('d.companyId', 'companyId')
        .addSelect('SUM(s.impressionCount)', 'impressionCount')
        .addSelect('SUM(s.clickCount)', 'clickCount')
        .where('d.companyId IN (:...ids)', { ids: companyIds })
        .groupBy('d.companyId')
        .getRawMany<{
          companyId: string;
          impressionCount: string;
          clickCount: string;
        }>();

      for (const r of statRows) {
        impressionCountMap.set(Number(r.companyId), Number(r.impressionCount) || 0);
        clickCountMap.set(Number(r.companyId), Number(r.clickCount) || 0);
      }
    }

    return plainToInstance(CompanyResponseDto, entities, {
      excludeExtraneousValues: true,
    }).map((c) => ({
      ...c,
      discountCount: discountCountMap.get(c.id) ?? 0,
      couponCount: couponCountMap.get(c.id) ?? 0,
      impressionCount: impressionCountMap.get(c.id) ?? 0,
      clickCount: clickCountMap.get(c.id) ?? 0,
    }));
  }

  async create(requestDto: CreateCompanyRequestDto) {
    const userEntity = await this.userRepository.findOne({
      where: { id: requestDto.userId },
    });

    if (!userEntity) {
      throw new NotFoundException(
        `해당하는 유저를 찾을 수 없습니다. userId=${requestDto.userId}`,
      );
    }

    const payload = await this.fillCoordinatesFromAddress(
      {
        ...requestDto,
      },
      undefined,
      true,
    );

    const entity = await this.companyRepository.save(
      Object.assign(new Company(), {
        ...payload,
        // 대표자명 미입력 시 유저 실명으로 등록한다.
        ownerName: payload.ownerName ?? userEntity.name ?? '',
        active: payload.active ?? false,
      }),
    );

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllCompanyRequestDto) {
    const queryBuilder = this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect('company.images', 'images')
      // 탈퇴(soft delete)한 회원의 업체는 제외한다.
      .innerJoin('company.user', 'owner')
      .where('owner.deletedAt IS NULL')
      // 날짜 필터링
      .andWhere(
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
      .addOrderBy('images.displayOrder', 'ASC')
      .orderBy('company.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

    const dto = await this.enrichCompanies(entities);

    return new ResponseDto(dto, queries.getMeta(totalCount));
  }

  async findNearby(queries: QueryCompanyNearbyRequestDto) {
    const radiusKm = Math.min(Math.max(queries.radiusKm ?? 10, 1), 100);
    const limit = Math.min(Math.max(queries.limit ?? 100, 1), 200);

    const latDelta = radiusKm / 111;
    const lngDelta =
      radiusKm /
      (111 * Math.max(Math.cos((queries.latitude * Math.PI) / 180), 0.01));

    const queryBuilder = this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect('company.images', 'images')
      .where('company.latitude BETWEEN :minLat AND :maxLat', {
        minLat: queries.latitude - latDelta,
        maxLat: queries.latitude + latDelta,
      })
      .andWhere('company.longitude BETWEEN :minLng AND :maxLng', {
        minLng: queries.longitude - lngDelta,
        maxLng: queries.longitude + lngDelta,
      });
    queryBuilder.addOrderBy('images.displayOrder', 'ASC');

    if (queries.search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('company.name LIKE :search', {
            search: `%${queries.search}%`,
          })
            .orWhere('company.description LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('company.address LIKE :search', {
              search: `%${queries.search}%`,
            });
        }),
      );
    }

    if (queries.category) {
      queryBuilder.andWhere('company.category = :category', {
        category: queries.category,
      });
    }

    const candidates = await queryBuilder.getMany();

    const nearby = candidates
      .map((company) => ({
        company,
        distanceKm: this.distanceKm(
          queries.latitude,
          queries.longitude,
          company.latitude,
          company.longitude,
        ),
      }))
      .filter((item) => item.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit)
      .map((item) => item.company);

    const dto = await this.enrichCompanies(nearby);

    return new ResponseDto(dto);
  }

  async findOne(id: number) {
    const entity = await this.companyRepository.findOne({
      where: { id },
      relations: { images: true },
      order: { images: { displayOrder: 'ASC' } },
    });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    const discountCount = await this.discountRepository.count({
      where: { companyId: entity.id },
    });
    const couponCount = await this.couponRepository.count({
      where: { companyId: entity.id },
    });

    const statRow = await this.discountStatRepository
      .createQueryBuilder('s')
      .innerJoin(Discount, 'd', 'd.id = s.discountId')
      .select('SUM(s.impressionCount)', 'impressionCount')
      .addSelect('SUM(s.clickCount)', 'clickCount')
      .where('d.companyId = :companyId', { companyId: entity.id })
      .getRawOne<{ impressionCount: string; clickCount: string }>();

    const dto = plainToInstance(CompanyResponseDto, entity, {
      excludeExtraneousValues: true,
    });
    (dto as any).discountCount = discountCount;
    (dto as any).couponCount = couponCount;
    (dto as any).impressionCount = Number(statRow?.impressionCount) || 0;
    (dto as any).clickCount = Number(statRow?.clickCount) || 0;

    return new ResponseDto(dto);
  }

  async update(id: number, requestDto: UpdateCompanyRequestDto) {
    const entity = await this.companyRepository.findOneBy({ id });

    if (!entity) {
      throw new NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
    }

    const shouldResolve =
      requestDto.address !== undefined ||
      requestDto.latitude !== undefined ||
      requestDto.longitude !== undefined;

    const payload = await this.fillCoordinatesFromAddress(
      {
        ...requestDto,
      },
      entity.address,
      shouldResolve,
    );

    await this.companyRepository.update(id, payload);
    await entity.reload();

    return new ResponseDto(
      plainToInstance(CompanyResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async registerFiles(companyId: number, files: Express.MulterS3.File[]) {
    const companyEntity = await this.companyRepository.findOneBy({
      id: companyId,
    });

    if (!companyEntity) {
      throw new NotFoundException(
        `해당하는 관리내역을 찾을 수 없습니다. companyId=${companyId}`,
      );
    }

    if (files.length === 0) {
      throw new BadRequestException('파일을 등록해주세요.');
    }

    /* 파일의 개수만큼의 이미지를 테이블에 등록한다. */
      const fileEntities = files.map((file) => {
      const imageEntity = new CompanyImage();
      imageEntity.companyId = companyId;
      imageEntity.url = file.location;
      imageEntity.name = file.originalname;
      imageEntity.size = file.size;
      imageEntity.type = file.contentType;
      imageEntity.displayOrder = 0;

      return imageEntity;
    });

    const maxOrderRow = await this.companyImageRepository
      .createQueryBuilder('image')
      .select('COALESCE(MAX(image.displayOrder), -1)', 'maxOrder')
      .where('image.companyId = :companyId', { companyId })
      .getRawOne<{ maxOrder: string }>();

    const startOrder = Number(maxOrderRow?.maxOrder ?? -1) + 1;
    fileEntities.forEach((entity, index) => {
      entity.displayOrder = startOrder + index;
    });

    const savedEntities = await this.companyImageRepository.save(fileEntities);

    return new ResponseDto(
      plainToInstance(CommonImageResponseDto, savedEntities, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async removeFile(id: number) {
    const entity = await this.companyImageRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(
        `해당하는 게시글 이미지를 찾을 수 없습니다. Id=${id}`,
      );
    }

    await this.companyImageRepository.softRemove(entity);

    return new ResponseDto();
  }

  async updateFileOrders(companyId: number, imageIds: number[]) {
    const entities = await this.companyImageRepository.find({
      where: {
        id: In(imageIds),
        companyId,
      },
    });

    if (entities.length !== imageIds.length) {
      throw new NotFoundException('일부 업체 이미지를 찾을 수 없습니다.');
    }

    const entityMap = new Map(entities.map((entity) => [entity.id, entity]));
    const orderedEntities = imageIds.map((id, index) => {
      const entity = entityMap.get(id)!;
      entity.displayOrder = index;
      return entity;
    });

    await this.companyImageRepository.save(orderedEntities);

    return new ResponseDto();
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

  private kstDateString(date = new Date()): string {
    const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
    return kst.toISOString().slice(0, 10);
  }

  async getStats(companyId: number, startDate?: string, endDate?: string) {
    const discounts = await this.discountRepository.find({
      where: { companyId },
      select: ['id', 'name'],
    });
    const discountIds = discounts.map((d) => d.id);
    if (discountIds.length === 0) {
      return new ResponseDto({
        totalImpressionCount: 0,
        totalClickCount: 0,
        byDiscount: [],
        series: [],
      });
    }

    const start =
      startDate ??
      this.kstDateString(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
    const end = endDate ?? this.kstDateString();

    const rowsRaw = await this.discountStatRepository
      .createQueryBuilder('s')
      .select('s.discountId', 'discountId')
      .addSelect('s.date', 'date')
      .addSelect('s.impressionCount', 'impressionCount')
      .addSelect('s.clickCount', 'clickCount')
      .where('s.discountId IN (:...ids)', { ids: discountIds })
      .andWhere('s.date BETWEEN :start AND :end', { start, end })
      .getRawMany<{
        discountId: string;
        date: string;
        impressionCount: string;
        clickCount: string;
      }>();

    const nameMap = new Map<number, string>();
    for (const d of discounts) nameMap.set(d.id, d.name ?? '');

    const byDiscount = new Map<
      number,
      { discountId: number; discountName: string; impressionCount: number; clickCount: number }
    >();
    const seriesMap = new Map<
      string,
      { date: string; impressionCount: number; clickCount: number }
    >();

    let totalImpressionCount = 0;
    let totalClickCount = 0;

    for (const r of rowsRaw) {
      const discountId = Number(r.discountId);
      const impression = Number(r.impressionCount) || 0;
      const click = Number(r.clickCount) || 0;

      totalImpressionCount += impression;
      totalClickCount += click;

      if (!byDiscount.has(discountId)) {
        byDiscount.set(discountId, {
          discountId,
          discountName: nameMap.get(discountId) ?? '',
          impressionCount: 0,
          clickCount: 0,
        });
      }
      const dStat = byDiscount.get(discountId)!;
      dStat.impressionCount += impression;
      dStat.clickCount += click;

      if (!seriesMap.has(r.date)) {
        seriesMap.set(r.date, {
          date: r.date,
          impressionCount: 0,
          clickCount: 0,
        });
      }
      const s = seriesMap.get(r.date)!;
      s.impressionCount += impression;
      s.clickCount += click;
    }

    const rows = rowsRaw.map((r) => ({
      date: r.date,
      discountId: Number(r.discountId),
      impressionCount: Number(r.impressionCount) || 0,
      clickCount: Number(r.clickCount) || 0,
    }));

    return new ResponseDto({
      totalImpressionCount,
      totalClickCount,
      byDiscount: Array.from(byDiscount.values()),
      series: Array.from(seriesMap.values()).sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
      rows,
    });
  }
}
