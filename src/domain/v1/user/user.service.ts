import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Brackets, In, Repository } from 'typeorm'; // ✅ In 추가
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { InfoUserResponseDto } from './dto/res/info-user-response.dto';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { QueryUserRequestDto } from './dto/req/query-user-request.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { UserAdminUpdateRequestDto } from './dto/req/user-admin-update-request.dto';
import { QueryUserInfoRequestDto } from './dto/req/query-user-info-request.dto';
import { Interest } from '../interest/entities/interest.entity'; // ✅ 경로 맞게 수정

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Interest) // ✅ 추가
    private readonly interestRepository: Repository<Interest>,
  ) {}

  private buildLabel(list: string[]) {
    if (!list || list.length === 0) return '';
    if (list.length === 1) return list[0];
    return `${list[0]} 등 ${list.length}건`;
  }

  async info(request: CustomRequest, queries: QueryUserInfoRequestDto) {
    const user = request.user;
    const role = user.role;

    if (role !== RoleEnum.ADMIN && queries.userId) {
      throw new BadRequestException(
        '관리자만 userId 를 활용한 유저 정보를 조회할 수 있습니다.',
      );
    }

    if (role === RoleEnum.ADMIN && !queries.userId) {
      throw new BadRequestException(
        '관리자는 유저 정보를 조회하기 위해 userId 쿼리파라미터가 필수입니다.',
      );
    }

    const userId = role === RoleEnum.ADMIN ? queries.userId : user.sub;

    const userEntity = await this.userRepository.findOne({
      where: { id: userId },
      relations: { companies: true, organization: true }, // ✅ 업체, 소속 단체
    });

    if (!userEntity) {
      throw new NotFoundException(
        `해당 유저가 존재하지 않습니다. id=${userId}`,
      );
    }

    // ✅ 관심(유저 귀속) 조회
    const interests = await this.interestRepository.find({
      where: { userId },
      select: { region: true, category: true },
      order: { id: 'DESC' },
    });

    const interestRegions = Array.from(
      new Set(interests.map((i) => i.region).filter(Boolean)),
    );
    const interestCategories = Array.from(
      new Set(interests.map((i) => i.category).filter(Boolean)),
    );

    return new ResponseDto(
      plainToInstance(
        InfoUserResponseDto,
        {
          ...userEntity,
          tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),

          // ✅ DTO에 추가한 필드 채우기
          organizationName: userEntity.organization?.name,
          interestRegions,
          interestRegionsLabel: this.buildLabel(interestRegions),
          interestCategories,
          interestCategoriesLabel: this.buildLabel(interestCategories),
        },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async findAll(queries: QueryUserRequestDto) {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.role != :role', { role: RoleEnum.ADMIN })
      .andWhere(
        new Brackets((qb) => {
          qb.where('user.username LIKE :search', {
            search: `%${queries.search ?? ''}%`,
          }).orWhere('user.name LIKE :search', {
            search: `%${queries.search ?? ''}%`,
          });
        }),
      )
      .orderBy('user.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

    const userIds = entities.map((u) => u.id);

    // ✅ 업체 한번에 로딩 (리스트에서 companies 안나오는 문제 해결)
    const usersWithCompanies = await this.userRepository.find({
      where: { id: In(userIds) },
      relations: { companies: true },
    });
    const companyMap = new Map<number, any[]>(
      usersWithCompanies.map((u) => [u.id, u.companies ?? []]),
    );

    // ✅ 관심 한번에 로딩
    const interests = await this.interestRepository.find({
      where: { userId: In(userIds) },
      select: { userId: true, region: true, category: true },
      order: { id: 'DESC' },
    });

    const agg = new Map<
      number,
      { regions: Set<string>; categories: Set<string> }
    >();

    for (const it of interests) {
      if (it.userId == null) continue; // ✅ 추가: null이면 유저 관심이 아님
      const uid = it.userId; // ✅ number로 좁혀짐

      const cur = agg.get(uid) ?? {
        regions: new Set<string>(),
        categories: new Set<string>(),
      };

      if (it.region) cur.regions.add(it.region);
      if (it.category) cur.categories.add(it.category);

      agg.set(uid, cur);
    }

    const entitiesWithExtras = await Promise.all(
      entities.map(async (entity) => {
        const tel = await CipherUtils.decryptWithAES256CTR(entity.tel);

        const a = agg.get(entity.id) ?? {
          regions: new Set<string>(),
          categories: new Set<string>(),
        };
        const interestRegions = Array.from(a.regions);
        const interestCategories = Array.from(a.categories);

        return {
          ...entity,
          tel,

          // ✅ 업체
          companies: companyMap.get(entity.id) ?? [],

          // ✅ 관심
          interestRegions,
          interestRegionsLabel: this.buildLabel(interestRegions),
          interestCategories,
          interestCategoriesLabel: this.buildLabel(interestCategories),
        };
      }),
    );

    return new ResponseDto(
      plainToInstance(InfoUserResponseDto, entitiesWithExtras, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async adminUpdate(userId: number, requestDto: UserAdminUpdateRequestDto) {
    const entity = await this.userRepository.findOneBy({ id: userId });

    if (!entity) {
      throw new NotFoundException(
        `해당 유저가 존재하지 않습니다. id=${userId}`,
      );
    }

    await entity.adminUpdate(requestDto);

    return new ResponseDto(
      plainToInstance(InfoUserResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
