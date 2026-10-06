import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { User } from '../user/entities/user.entity';
import { AdSendHistory } from '../notification-token/entities/ad-send-history.entity';
import { Organization } from './entities/organization.entity';
import { CreateOrganizationRequestDto } from './dto/req/create-organization-request.dto';
import { UpdateOrganizationRequestDto } from './dto/req/update-organization-request.dto';
import { QueryOrganizationRequestDto } from './dto/req/query-organization-request.dto';
import { QueryOrganizationAdHistoryRequestDto } from './dto/req/query-organization-ad-history-request.dto';
import {
  OrganizationAdHistoryResponseDto,
  OrganizationCodeResponseDto,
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

  /* ============================ 앱 ============================ */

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
