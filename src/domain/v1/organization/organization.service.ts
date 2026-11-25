import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { User } from '../user/entities/user.entity';
import { AdSendHistory } from '../notification-token/entities/ad-send-history.entity';
import { Organization } from './entities/organization.entity';
import { OrganizationCoupon } from './entities/organization-coupon.entity';
import { OrganizationCouponUse } from './entities/organization-coupon-use.entity';
import { CreateOrganizationRequestDto } from './dto/req/create-organization-request.dto';
import { UpdateOrganizationRequestDto } from './dto/req/update-organization-request.dto';
import { QueryOrganizationRequestDto } from './dto/req/query-organization-request.dto';
import { QueryOrganizationAdHistoryRequestDto } from './dto/req/query-organization-ad-history-request.dto';
import { CreateOrganizationCouponRequestDto } from './dto/req/create-organization-coupon-request.dto';
import {
  QueryOrganizationCouponRequestDto,
  QueryOrganizationCouponUseRequestDto,
} from './dto/req/query-organization-coupon-request.dto';
import {
  OrganizationAdHistoryResponseDto,
  OrganizationMemberResponseDto,
  OrganizationCodeResponseDto,
  OrganizationCouponResponseDto,
  OrganizationCouponUseResponseDto,
  OrganizationResponseDto,
} from './dto/res/organization-response.dto';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AdSendHistory)
    private readonly adSendHistoryRepository: Repository<AdSendHistory>,
    @InjectRepository(OrganizationCoupon)
    private readonly organizationCouponRepository: Repository<OrganizationCoupon>,
    @InjectRepository(OrganizationCouponUse)
    private readonly organizationCouponUseRepository: Repository<OrganizationCouponUse>,
  ) {}

  /* ============================ 관리자 ============================ */

  async create(requestDto: CreateOrganizationRequestDto) {
    await this.ensureCodeAvailable(requestDto.code);

    const saved = await this.organizationRepository.save(
      Object.assign(new Organization(), requestDto),
    );
    return new ResponseDto(this.toResponse(saved, 0));
  }

  async findAll(queries: QueryOrganizationRequestDto) {
    const queryBuilder = this.organizationRepository
      .createQueryBuilder('organization')
      .orderBy('organization.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    if (queries.search) {
      queryBuilder.where(
        '(organization.name LIKE :search OR organization.code LIKE :search)',
        { search: `%${queries.search}%` },
      );
    }

    const [organizations, totalCount] = await queryBuilder.getManyAndCount();
    const usedCounts = await this.countUsers(organizations.map((o) => o.id));

    return new ResponseDto(
      organizations.map((o) => this.toResponse(o, usedCounts.get(o.id) ?? 0)),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const organization = await this.getOrganization(id);
    const usedCounts = await this.countUsers([id]);
    return new ResponseDto(
      this.toResponse(organization, usedCounts.get(id) ?? 0),
    );
  }

  async update(id: number, requestDto: UpdateOrganizationRequestDto) {
    const organization = await this.getOrganization(id);

    if (requestDto.code && requestDto.code !== organization.code) {
      await this.ensureCodeAvailable(requestDto.code);
    }

    const usedCount = (await this.countUsers([id])).get(id) ?? 0;
    if (
      requestDto.contractCount !== undefined &&
      requestDto.contractCount < usedCount
    ) {
      throw new BadRequestException(
        `계약 수는 현재 사용 수(${usedCount}) 보다 작을 수 없습니다.`,
      );
    }

    const saved = await this.organizationRepository.save(
      Object.assign(organization, requestDto),
    );
    return new ResponseDto(this.toResponse(saved, usedCount));
  }

  /**
   * 해당 단체 코드를 등록한 회원 목록 (회원별 업체 포함)
   */
  async findMembers(id: number) {
    await this.getOrganization(id);

    const users = await this.userRepository.find({
      where: { organizationId: id },
      relations: { companies: true },
      order: { organizationJoinedAt: 'DESC', id: 'DESC' },
    });

    const data: OrganizationMemberResponseDto[] = users.map((u) => ({
      userId: u.id,
      username: u.username,
      name: u.name,
      tel: u.tel,
      organizationJoinedAt: u.organizationJoinedAt,
      companies: (u.companies ?? [])
        .filter((c) => !c.deletedAt)
        .map((c) => ({ id: c.id, name: c.name })),
    }));

    return new ResponseDto(data);
  }

  /**
   * 해당 단체 코드를 등록한 유저들의 손님 불러오기 발송 내역
   */
  async findAdHistories(
    id: number,
    queries: QueryOrganizationAdHistoryRequestDto,
  ) {
    await this.getOrganization(id);

    const [histories, totalCount] = await this.adSendHistoryRepository
      .createQueryBuilder('history')
      .leftJoinAndSelect('history.user', 'user')
      .leftJoinAndSelect('history.company', 'company')
      .where('history.organizationId = :id', { id })
      .orderBy('history.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .getManyAndCount();

    const data: OrganizationAdHistoryResponseDto[] = histories.map((h) => ({
      id: h.id,
      userId: h.userId,
      userName: h.user?.name,
      username: h.user?.username,
      companyName: h.company?.name,
      discountName: h.discountName,
      adType: h.adType,
      targetLabel: h.targetLabel,
      targetCount: h.targetCount,
      successCount: h.successCount,
      createdAt: h.createdAt,
    }));

    return new ResponseDto(data, queries.getMeta(totalCount));
  }

  /**
   * 단체 쿠폰 등록
   */
  async createCoupon(
    id: number,
    requestDto: CreateOrganizationCouponRequestDto,
  ) {
    await this.getOrganization(id);

    const entity = requestDto.toEntity(id);
    if (entity.endAt < entity.startAt) {
      throw new BadRequestException('마감일은 시작일 이후여야 합니다.');
    }

    const saved = await this.organizationCouponRepository.save(entity);
    return new ResponseDto(
      this.toCouponResponse(saved, { usedCount: 0, usedUserCount: 0 }),
    );
  }

  /**
   * 단체 쿠폰 목록 (사용한 유저 수 포함)
   */
  async findCoupons(id: number, queries: QueryOrganizationCouponRequestDto) {
    await this.getOrganization(id);

    const [coupons, totalCount] =
      await this.organizationCouponRepository.findAndCount({
        where: { organizationId: id },
        order: { id: 'DESC' },
        ...queries.getPagingProps(),
      });
    const usedCounts = await this.countCouponUses(coupons.map((c) => c.id));

    return new ResponseDto(
      coupons.map((c) =>
        this.toCouponResponse(c, {
          usedCount: usedCounts.get(c.id)?.count ?? 0,
          usedUserCount: usedCounts.get(c.id)?.userCount ?? 0,
        }),
      ),
      queries.getMeta(totalCount),
    );
  }

  /**
   * 단체 쿠폰 사용 현황 (사용 1회당 1행, 최신순)
   */
  async findCouponUses(
    id: number,
    couponId: number,
    queries: QueryOrganizationCouponUseRequestDto,
  ) {
    const exists = await this.organizationCouponRepository.exists({
      where: { id: couponId, organizationId: id },
      withDeleted: true,
    });
    if (!exists) {
      throw new NotFoundException(
        `단체 쿠폰을 찾을 수 없습니다. id=${couponId}`,
      );
    }

    const [uses, totalCount] = await this.organizationCouponUseRepository
      .createQueryBuilder('couponUse')
      .leftJoinAndSelect('couponUse.user', 'user')
      .leftJoinAndSelect('couponUse.adSendHistory', 'history')
      .leftJoinAndSelect('history.company', 'company')
      .where('couponUse.organizationCouponId = :couponId', { couponId })
      .orderBy('couponUse.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .getManyAndCount();

    const data: OrganizationCouponUseResponseDto[] = uses.map((u) => ({
      id: u.id,
      userId: u.userId,
      userName: u.user?.name,
      username: u.user?.username,
      companyName: u.adSendHistory?.company?.name,
      discountName: u.adSendHistory?.discountName,
      targetLabel: u.adSendHistory?.targetLabel,
      targetCount: u.adSendHistory?.targetCount,
      successCount: u.adSendHistory?.successCount,
      usedAt: u.createdAt,
    }));

    return new ResponseDto(data, queries.getMeta(totalCount));
  }

  /**
   * 단체 쿠폰 삭제 (이미 사용한 내역은 유지)
   */
  async removeCoupon(id: number, couponId: number) {
    const coupon = await this.organizationCouponRepository.findOneBy({
      id: couponId,
      organizationId: id,
    });
    if (!coupon) {
      throw new NotFoundException(
        `단체 쿠폰을 찾을 수 없습니다. id=${couponId}`,
      );
    }
    await this.organizationCouponRepository.softRemove(coupon);
    return new ResponseDto(this.toCouponResponse(coupon));
  }

  /* ============================ 앱 ============================ */

  /**
   * 내 단체 쿠폰 중 지금 사용 가능한 쿠폰 (기간 내 + 인당 사용 개수가 남음)
   */
  async findMyCoupons(user: CustomJwtPayload) {
    const userEntity = await this.userRepository.findOneBy({ id: user.sub });
    if (!userEntity?.organizationId) return new ResponseDto([]);

    const now = new Date();
    const coupons = await this.organizationCouponRepository.find({
      where: {
        organizationId: userEntity.organizationId,
        startAt: LessThanOrEqual(now),
        endAt: MoreThanOrEqual(now),
      },
      relations: { organization: true },
      order: { endAt: 'ASC' },
    });

    const usedCounts = await this.countCouponUses(
      coupons.map((c) => c.id),
      user.sub,
    );

    return new ResponseDto(
      coupons
        .map((c) => ({
          coupon: c,
          remainingCount: c.perUserLimit - (usedCounts.get(c.id)?.count ?? 0),
        }))
        .filter(({ remainingCount }) => remainingCount > 0)
        .map(({ coupon, remainingCount }) =>
          this.toCouponResponse(coupon, { status: '사용전', remainingCount }),
        ),
    );
  }

  /**
   * 손님 불러오기에 단체 쿠폰을 쓸 수 있는지 확인한다.
   */
  async validateCouponForAd(
    userId: number,
    couponId: number,
    request: { isNationwide: boolean; distanceKm?: number },
  ) {
    const [user, coupon] = await Promise.all([
      this.userRepository.findOneBy({ id: userId }),
      this.organizationCouponRepository.findOneBy({ id: couponId }),
    ]);
    if (!coupon) {
      throw new NotFoundException(
        `단체 쿠폰을 찾을 수 없습니다. organizationCouponId=${couponId}`,
      );
    }
    if (
      !user?.organizationId ||
      user.organizationId !== coupon.organizationId
    ) {
      throw new BadRequestException('소속 단체의 쿠폰이 아닙니다.');
    }
    if (new Date(coupon.startAt).getTime() > Date.now()) {
      throw new BadRequestException('아직 사용할 수 없는 쿠폰입니다.');
    }
    if (new Date(coupon.endAt).getTime() < Date.now()) {
      throw new BadRequestException('기간이 만료된 쿠폰입니다.');
    }
    if (
      coupon.isNationwide !== request.isNationwide ||
      (!coupon.isNationwide && coupon.distanceKm !== request.distanceKm)
    ) {
      throw new BadRequestException(
        '쿠폰 종류와 광고 반경이 일치하지 않습니다.',
      );
    }
    const usedCount = await this.organizationCouponUseRepository.count({
      where: { organizationCouponId: couponId, userId },
    });
    if (usedCount >= coupon.perUserLimit) {
      throw new BadRequestException(
        '사용 가능한 횟수를 모두 사용한 쿠폰입니다.',
      );
    }
    return coupon;
  }

  /**
   * 단체 쿠폰 사용 처리.
   * 동시에 요청해도 인당 사용 개수를 넘지 않도록 쿠폰 행을 잠그고 다시 센다.
   */
  async markCouponUsed(couponId: number, userId: number) {
    return this.dataSource.transaction(async (manager) => {
      const coupon = await manager
        .getRepository(OrganizationCoupon)
        .createQueryBuilder('coupon')
        .setLock('pessimistic_write')
        .where('coupon.id = :couponId', { couponId })
        .getOne();
      if (!coupon) {
        throw new NotFoundException(
          `단체 쿠폰을 찾을 수 없습니다. organizationCouponId=${couponId}`,
        );
      }

      const usedCount = await manager.count(OrganizationCouponUse, {
        where: { organizationCouponId: couponId, userId },
      });
      if (usedCount >= coupon.perUserLimit) {
        throw new BadRequestException(
          '사용 가능한 횟수를 모두 사용한 쿠폰입니다.',
        );
      }

      return manager.save(
        manager.create(OrganizationCouponUse, {
          organizationCouponId: couponId,
          userId,
        }),
      );
    });
  }

  /** 단체 쿠폰 사용 내역에 손님 불러오기 발송 내역을 연결한다. */
  async linkCouponUseHistory(useId: number, adSendHistoryId: number) {
    await this.organizationCouponUseRepository.update(useId, {
      adSendHistoryId,
    });
  }

  /** 발송 실패 시 단체 쿠폰 사용을 되돌린다. */
  async cancelCouponUse(use: OrganizationCouponUse) {
    await this.organizationCouponUseRepository.delete(use.id);
  }

  /**
   * 단체 코드 확인 (회원가입 화면에서 사용, 로그인 불필요)
   */
  async verifyCode(code: string) {
    const organization = await this.organizationRepository.findOneBy({ code });
    if (!organization) {
      throw new NotFoundException('존재하지 않는 단체 코드입니다.');
    }

    const usedCount = (await this.countUsers([organization.id])).get(
      organization.id,
    );
    if ((usedCount ?? 0) >= organization.contractCount) {
      throw new ConflictException(
        '사용 가능한 인원을 초과한 단체 코드입니다. 단체에 문의해주세요.',
      );
    }

    const data: OrganizationCodeResponseDto = {
      id: organization.id,
      name: organization.name,
    };
    return new ResponseDto(data);
  }

  /**
   * 로그인한 사업자 회원이 단체 코드를 등록한다.
   */
  async join(user: CustomJwtPayload, code: string) {
    const organization = await this.dataSource.transaction(async (manager) => {
      const userEntity = await manager.findOneBy(User, { id: user.sub });
      if (!userEntity) {
        throw new NotFoundException('유저를 찾을 수 없습니다.');
      }
      return this.assignOrganization(manager, userEntity, code);
    });

    const data: OrganizationCodeResponseDto = {
      id: organization.id,
      name: organization.name,
    };
    return new ResponseDto(data);
  }

  /**
   * 유저에게 단체를 연결한다. (회원가입 트랜잭션에서도 사용)
   * 동시에 여러 유저가 등록해도 계약 수를 넘지 않도록 단체 행을 잠근다.
   */
  async assignOrganization(
    manager: EntityManager,
    userEntity: User,
    code: string,
  ) {
    const organization = await manager
      .getRepository(Organization)
      .createQueryBuilder('organization')
      .setLock('pessimistic_write')
      .where('organization.code = :code', { code: code.trim() })
      .getOne();

    if (!organization) {
      throw new NotFoundException('존재하지 않는 단체 코드입니다.');
    }

    if (userEntity.organizationId === organization.id) {
      return organization;
    }

    const usedCount = await manager.count(User, {
      where: { organizationId: organization.id },
    });
    if (usedCount >= organization.contractCount) {
      throw new ConflictException(
        '사용 가능한 인원을 초과한 단체 코드입니다. 단체에 문의해주세요.',
      );
    }

    await manager.update(User, userEntity.id, {
      organizationId: organization.id,
      organizationJoinedAt: new Date(),
    });
    userEntity.organizationId = organization.id;

    return organization;
  }

  /* ============================ 공통 ============================ */

  private async getOrganization(id: number) {
    const organization = await this.organizationRepository.findOneBy({ id });
    if (!organization) {
      throw new NotFoundException(`단체를 찾을 수 없습니다. id=${id}`);
    }
    return organization;
  }

  private async ensureCodeAvailable(code: string) {
    const exists = await this.organizationRepository.exists({
      where: { code },
      withDeleted: true,
    });
    if (exists) {
      throw new ConflictException('이미 사용 중인 단체 코드입니다.');
    }
  }

  /** 단체별 사용 수 (탈퇴 회원 제외) */
  private async countUsers(organizationIds: number[]) {
    if (organizationIds.length === 0) return new Map<number, number>();

    const rows = await this.userRepository
      .createQueryBuilder('user')
      .select('user.organizationId', 'organizationId')
      .addSelect('COUNT(*)', 'count')
      .where({ organizationId: In(organizationIds) })
      .groupBy('user.organizationId')
      .getRawMany<{ organizationId: number; count: string }>();

    return new Map(
      rows.map((r) => [Number(r.organizationId), Number(r.count)]),
    );
  }

  /** 단체 쿠폰별 사용 횟수와 사용한 회원 수 (userId 를 주면 해당 회원의 사용만 센다) */
  private async countCouponUses(couponIds: number[], userId?: number) {
    const result = new Map<number, { count: number; userCount: number }>();
    if (couponIds.length === 0) return result;

    const queryBuilder = this.organizationCouponUseRepository
      .createQueryBuilder('couponUse')
      .select('couponUse.organizationCouponId', 'couponId')
      .addSelect('COUNT(*)', 'count')
      .addSelect('COUNT(DISTINCT couponUse.userId)', 'userCount')
      .where({ organizationCouponId: In(couponIds) })
      .groupBy('couponUse.organizationCouponId');
    if (userId) {
      queryBuilder.andWhere('couponUse.userId = :userId', { userId });
    }

    const rows = await queryBuilder.getRawMany<{
      couponId: number;
      count: string;
      userCount: string;
    }>();
    for (const r of rows) {
      result.set(Number(r.couponId), {
        count: Number(r.count),
        userCount: Number(r.userCount),
      });
    }
    return result;
  }

  private couponStatusOf(coupon: OrganizationCoupon) {
    const now = Date.now();
    if (new Date(coupon.endAt).getTime() < now) return '기간 만료';
    if (new Date(coupon.startAt).getTime() > now) return '시작 전';
    return '진행 중';
  }

  private toCouponResponse(
    coupon: OrganizationCoupon,
    extra: {
      usedCount?: number;
      usedUserCount?: number;
      remainingCount?: number;
      status?: string;
    } = {},
  ): OrganizationCouponResponseDto {
    return {
      id: coupon.id,
      organizationId: coupon.organizationId,
      organizationName: coupon.organization?.name,
      name: coupon.name,
      type: coupon.type,
      distanceKm: coupon.distanceKm,
      isNationwide: coupon.isNationwide,
      startAt: coupon.startAt,
      endAt: coupon.endAt,
      perUserLimit: coupon.perUserLimit,
      status: extra.status ?? this.couponStatusOf(coupon),
      usedCount: extra.usedCount,
      usedUserCount: extra.usedUserCount,
      remainingCount: extra.remainingCount,
      createdAt: coupon.createdAt,
    };
  }

  private toResponse(
    organization: Organization,
    usedCount: number,
  ): OrganizationResponseDto {
    return {
      id: organization.id,
      name: organization.name,
      code: organization.code,
      contractCount: organization.contractCount,
      usedCount,
      createdAt: organization.createdAt,
    };
  }
}
