import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';
import dayjs from 'dayjs';
import { plainToInstance } from 'class-transformer';

import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';

import { Discount } from './entities/discount.entity';
import { DiscountImage } from './entities/discount-image.entity';
import { DiscountStat } from './entities/discount-stat.entity';
import { Company } from '../company/entities/company.entity';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';

import { CompanyImage } from '../company/entities/company-image.entity'; // (프로젝트 종속 사용 시)
import { DiscountBookmark } from './entities/discount-bookmark.entity'; // ✅ 새로 추가된 엔티티

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(DiscountImage)
    private readonly discountImageRepository: Repository<DiscountImage>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(DiscountBookmark)
    private readonly bookmarkRepo: Repository<DiscountBookmark>,
    @InjectRepository(DiscountStat)
    private readonly discountStatRepository: Repository<DiscountStat>,
  ) {}

  /** [ADMIN, BUSINESS] 할인 생성 */
  private kstDateString(date = new Date()): string {
    const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
    return kst.toISOString().slice(0, 10);
  }

  private buildRegionVariants(token: string): string[] {
    const value = token.trim();
    if (!value) return [];

    const variants = new Set<string>([value, value.replace(/\s+/g, '')]);
    const suffixes = [
      '특별자치시',
      '특별시',
      '광역시',
      '자치시',
      '자치도',
      '도',
      '시',
      '구',
      '군',
      '읍',
      '면',
      '동',
      '리',
      '로',
      '길',
    ];

    const queue = [value];
    while (queue.length > 0) {
      const current = queue.pop()!;

      for (const suffix of suffixes) {
        if (current.endsWith(suffix) && current.length > suffix.length) {
          const stripped = current.slice(0, -suffix.length);
          if (!variants.has(stripped)) {
            variants.add(stripped);
            queue.push(stripped);
          }
        }
      }
    }

    for (const item of Array.from(variants)) {
      const noDigits = item.replace(/\d+/g, '');
      if (noDigits && noDigits !== item) {
        variants.add(noDigits);
      }
    }

    return Array.from(variants)
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item, index, self) => self.indexOf(item) === index);
  }

  private applyRegionFilter(qb: any, region?: string) {
    const value = (region ?? '').trim();
    if (!value) return;

    if (value === '제주도 전체') {
      qb.andWhere('company.address LIKE :jejuAll', {
        jejuAll: '%제주%',
      });
      return;
    }

    if (value.includes('제주') && value.includes('서귀포')) {
      qb.andWhere('company.address LIKE :jeju AND company.address LIKE :city', {
        jeju: '%제주%',
        city: '%서귀포시%',
      });
      return;
    }

    if (value.includes('제주') && value.includes('제주시')) {
      qb.andWhere('company.address LIKE :jeju AND company.address LIKE :city', {
        jeju: '%제주%',
        city: '%제주시%',
      });
      return;
    }

    const tokens = value.split(/\s+/).filter(Boolean).slice(0, 2);

    tokens.forEach((token, index) => {
      const variants = this.buildRegionVariants(token);
      qb.andWhere(
        new Brackets((qb2) => {
          variants.forEach((variant, variantIndex) => {
            qb2.orWhere(`company.address LIKE :regionToken${index}_${variantIndex}`, {
              [`regionToken${index}_${variantIndex}`]: `%${variant}%`,
            });
            qb2.orWhere(
              `REPLACE(company.address, ' ', '') LIKE :regionTokenNoSpace${index}_${variantIndex}`,
              {
                [`regionTokenNoSpace${index}_${variantIndex}`]: `%${variant.replace(/\s+/g, '')}%`,
              },
            );
          });
        }),
      );
    });
  }

  async incrementImpressionBulk(discountIds: number[]) {
    const ids = Array.from(new Set(discountIds)).filter((v) => v > 0);
    if (ids.length === 0) return new ResponseDto({ updated: 0 });

    const date = this.kstDateString();

    for (const id of ids) {
      const stat = await this.discountStatRepository.findOne({
        where: { discountId: id, date },
      });
      if (stat) {
        stat.impressionCount += 1;
        await this.discountStatRepository.save(stat);
      } else {
        await this.discountStatRepository.save(
          this.discountStatRepository.create({
            discountId: id,
            date,
            impressionCount: 1,
            clickCount: 0,
          }),
        );
      }
    }

    return new ResponseDto({ updated: ids.length });
  }

  async incrementClick(discountId: number) {
    const date = this.kstDateString();
    const stat = await this.discountStatRepository.findOne({
      where: { discountId, date },
    });
    if (stat) {
      stat.clickCount += 1;
      await this.discountStatRepository.save(stat);
    } else {
      await this.discountStatRepository.save(
        this.discountStatRepository.create({
          discountId,
          date,
          impressionCount: 0,
          clickCount: 1,
        }),
      );
    }
    return new ResponseDto({ updated: 1 });
  }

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

  /**
   * [NONE] 할인 전체 조회
   * - 선택적으로 userId 를 받아 isBookmarked, bookmarkCount 주입
   */
  async findAll(
    queries: QueryFindAllDiscountRequestDto,
    userId?: number,
    userRole?: RoleEnum,
  ) {
    const qb = this.discountRepository
      .createQueryBuilder('discount')
      .innerJoinAndSelect('discount.company', 'company')
      .leftJoinAndSelect('discount.images', 'images')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('discount.id', 'DESC');

    // 비활성(관리자 승인 전) 업체의 할인은 관리자와 업체 주인에게만 보인다.
    if (userRole !== RoleEnum.ADMIN) {
      qb.andWhere('(company.active = true OR company.userId = :viewerId)', {
        viewerId: userId ?? -1,
      });
    }

    if (queries.companyId) {
      qb.andWhere('company.id = :companyId', {
        companyId: queries.companyId,
      });
    }

    this.applyRegionFilter(qb, queries.region);

    // ⛔️ 주의: discount 엔티티에 startDate/endDate 컬럼이 없다면 아래 필터는 제거하세요.
    if (queries.startDate && !queries.endDate) {
      qb.andWhere('discount.startDate >= :startDate', {
        startDate: queries.startDate,
      });
    } else if (!queries.startDate && queries.endDate) {
      qb.andWhere('discount.endDate <= :endDate', {
        endDate: dayjs(queries.endDate).endOf('day').toDate(),
      });
    } else if (queries.startDate && queries.endDate) {
      qb.andWhere('discount.startDate BETWEEN :startDate AND :endDate', {
        startDate: queries.startDate,
        endDate: dayjs(queries.endDate).endOf('day').toDate(),
      });
    }

    if (queries.category1) {
      qb.andWhere('discount.category1 LIKE :category1', {
        category1: `%${queries.category1}%`,
      });
    }

    if (queries.category2) {
      qb.andWhere('discount.category2 LIKE :category2', {
        category2: `%${queries.category2}%`,
      });
    }

    if (queries.search) {
      qb.andWhere(
        new Brackets((qb2) => {
          qb2
            .where('discount.name LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('discount.description LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('company.name LIKE :search', {
              search: `%${queries.search}%`,
            });
        }),
      );
    }

    const [entities, totalCount] = await qb.getManyAndCount();

    // ====== 북마크 정보 주입 ======
    const discountIds = entities.map((e) => e.id);
    const countMap = await this.getBookmarkCountMap(discountIds);

    let mySet = new Set<number>();
    if (userId && discountIds.length > 0) {
      const mine = await this.bookmarkRepo.find({
        where: { userId, discountId: In(discountIds) },
      });
      mySet = new Set(mine.map((m) => m.discountId));
    }

    const dto = plainToInstance(DiscountResponseDto, entities, {
      excludeExtraneousValues: true,
    }).map((d) => ({
      ...d,
      bookmarkCount: countMap.get(d.id) ?? 0,
      isBookmarked: userId ? mySet.has(d.id) : undefined,
    }));

    return new ResponseDto(dto, queries.getMeta(totalCount));
  }

  /**
   * [NONE] 할인 단건 조회
   * - 선택적으로 userId 를 받아 isBookmarked, bookmarkCount 주입
   */
  async findOne(id: number, userId?: number, userRole?: RoleEnum) {
    const entity = await this.discountRepository.findOne({
      where: { id },
      relations: { company: true, images: true },
    });

    if (!entity) {
      throw new NotFoundException(
        '해당하는 할인 정보를 찾을 수 없습니다. id=' + id,
      );
    }

    // 업체가 삭제된 할인은 숨긴다. 비활성(승인 전) 업체의 할인은 관리자와 업체 주인에게만 보인다.
    const isOwner =
      userId !== undefined && entity.company?.userId === userId;
    if (
      userRole !== RoleEnum.ADMIN &&
      (!entity.company || (!entity.company.active && !isOwner))
    ) {
      throw new NotFoundException(
        '해당하는 할인 정보를 찾을 수 없습니다. id=' + id,
      );
    }

    const [count, mine] = await Promise.all([
      this.bookmarkRepo.count({ where: { discountId: id } }),
      userId
        ? this.bookmarkRepo.findOne({ where: { discountId: id, userId } })
        : Promise.resolve(null),
    ]);

    const dto = plainToInstance(DiscountResponseDto, entity, {
      excludeExtraneousValues: true,
    });
    dto.bookmarkCount = count;
    if (userId) dto.isBookmarked = !!mine;

    return new ResponseDto(dto);
  }

  /** [ADMIN, BUSINESS] 할인 수정 */
  async update(id: number, requestDto: UpdateDiscountRequestDto) {
    const entity = await this.discountRepository.findOne({
      where: { id },
      relations: { company: true },
    });

    if (!entity) {
      throw new NotFoundException(
        '해당하는 할인 정보를 찾을 수 없습니다. id=' + id,
      );
    }

    await this.discountRepository.update(id, requestDto);

    const exEntity = await this.discountRepository.findOne({
      where: { id },
      relations: { company: true },
    });

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, exEntity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** [ADMIN, BUSINESS] 이미지 등록 */
  async registerFiles(discountId: number, files: Express.MulterS3.File[]) {
    const discountEntity = await this.discountRepository.findOneBy({
      id: discountId,
    });

    if (!discountEntity) {
      throw new NotFoundException(
        `해당하는 할인 정보를 찾을 수 없습니다. discountId=${discountId}`,
      );
    }

    if (!files || files.length === 0) {
      throw new BadRequestException('파일을 등록해주세요.');
    }

    const fileEntities = files.map((file) => {
      const imageEntity = new DiscountImage();
      imageEntity.discountId = discountId;
      imageEntity.url = file.location;
      imageEntity.name = file.originalname;
      imageEntity.size = file.size;
      imageEntity.type = (file as any).contentType ?? file.mimetype;
      return imageEntity;
    });

    await this.discountImageRepository
      .createQueryBuilder()
      .insert()
      .into(DiscountImage)
      .values(fileEntities)
      .execute();

    return new ResponseDto();
  }

  /** [ADMIN, BUSINESS] 이미지 삭제 */
  async removeFile(id: number) {
    const entity = await this.discountImageRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(
        `해당하는 게시글 이미지를 찾을 수 없습니다. Id=${id}`,
      );
    }

    await this.discountImageRepository.softRemove(entity);
    return new ResponseDto();
  }

  /** [ADMIN, BUSINESS] 할인 삭제 */
  async remove(id: number) {
    const entity = await this.discountRepository.findOne({
      where: { id },
      relations: { company: true },
    });

    if (!entity) {
      throw new NotFoundException(
        '해당하는 할인 정보를 찾을 수 없습니다. id=' + id,
      );
    }

    await this.discountRepository.softRemove(entity);

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  // ==========================
  // ====== 북마크 관련 ========
  // ==========================

  /** [USER] 찜 토글 (있으면 삭제, 없으면 생성) */
  async toggleBookmark(userId: number, discountId: number) {
    console.log('[BMK] toggle userId=', userId, 'discountId=', discountId);

    const existed = await this.bookmarkRepo.findOne({
      where: { userId, discountId },
      withDeleted: true,          // ✅ 소프트삭제 여부까지 같이 확인
    });
    console.log('[BMK] existed=', !!existed, 'deletedAt=', existed?.deletedAt);

    if (existed && !existed.deletedAt) {
      await this.bookmarkRepo.softRemove(existed);
      console.log('[BMK] removed');
      return new ResponseDto({ removed: true });
    }

    // 소프트삭제 되어 있던 건이면 "복구"
    if (existed && existed.deletedAt) {
      await this.bookmarkRepo.recover(existed);
      console.log('[BMK] recovered');
      return new ResponseDto({ recovered: true, id: existed.id });
    }

    const created = this.bookmarkRepo.create({ userId, discountId });
    const saved = await this.bookmarkRepo.save(created);
    console.log('[BMK] created id=', saved.id);
    return new ResponseDto({ created: true, id: saved.id });
  }


  /** [USER] 내가 찜한 할인 리스트 */
  async findMyBookmarks(
    userId: number,
    queries: QueryFindAllDiscountRequestDto,
  ) {
    const qb = this.discountRepository
      .createQueryBuilder('discount')
      .innerJoin(
        'discount_bookmark',
        'db',
        'db.discountId = discount.id AND db.userId = :userId AND db.deletedAt IS NULL',
        { userId },
      )
      .innerJoinAndSelect('discount.company', 'company')
      .leftJoinAndSelect('discount.images', 'images')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('db.createdAt', 'DESC'); // 최근 찜순

    // (필요 시 카테고리/검색 필터 재사용)
    if (queries.companyId) {
      qb.andWhere('company.id = :companyId', { companyId: queries.companyId });
    }
    if (queries.category1) {
      qb.andWhere('discount.category1 LIKE :category1', {
        category1: `%${queries.category1}%`,
      });
    }
    if (queries.category2) {
      qb.andWhere('discount.category2 LIKE :category2', {
        category2: `%${queries.category2}%`,
      });
    }
    if (queries.search) {
      qb.andWhere(
        new Brackets((qb2) => {
          qb2
            .where('discount.name LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('discount.description LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('company.name LIKE :search', {
              search: `%${queries.search}%`,
            });
        }),
      );
    }

    const [entities, totalCount] = await qb.getManyAndCount();

    const discountIds = entities.map((e) => e.id);
    const countMap = await this.getBookmarkCountMap(discountIds);

    const dto = plainToInstance(DiscountResponseDto, entities, {
      excludeExtraneousValues: true,
    }).map((d) => ({
      ...d,
      isBookmarked: true,
      bookmarkCount: countMap.get(d.id) ?? 0,
    }));

    return new ResponseDto(dto, queries.getMeta(totalCount));
  }

  // ==========================
  // ====== 유틸 메서드 ========
  // ==========================

  /** 북마크 개수 맵 (discountId -> count) */
  private async getBookmarkCountMap(ids: number[]) {
    if (!ids.length) return new Map<number, number>();
    const rows = await this.bookmarkRepo
      .createQueryBuilder('db')
      .select('db.discountId', 'discountId')
      .addSelect('COUNT(1)', 'cnt')
      .where('db.discountId IN (:...ids)', { ids })
      .andWhere('db.deletedAt IS NULL') // soft delete 제외
      .groupBy('db.discountId')
      .getRawMany<{ discountId: string; cnt: string }>();

    return new Map<number, number>(
      rows.map((r) => [Number(r.discountId), Number(r.cnt)]),
    );
  }
}
