import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Brackets, Repository } from 'typeorm';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { InfoUserResponseDto } from './dto/res/info-user-response.dto';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { QueryUserRequestDto } from './dto/req/query-user-request.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { UserAdminUpdateRequestDto } from './dto/req/user-admin-update-request.dto';
import { QueryUserInfoRequestDto } from './dto/req/query-user-info-request.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async info(request: CustomRequest, queries: QueryUserInfoRequestDto) {
    const user = request.user;
    const role = user.role;

    /* 관리자가 아닌 경우 userId 쿼리가 존재할 경우 예외를 발생시킨다. */
    if (role !== RoleEnum.ADMIN && queries.userId) {
      throw new BadRequestException(
        '관리자만 userId 를 활용한 유저 정보를 조회할 수 있습니다.',
      );
    }

    /* 관리자이나, 쿼리가 존재하지 않을 경우 예외를 발생시킨다. 단, 관리자가 앱을 통해 접근하려는 경우는 제외한다.*/
    if (role === RoleEnum.ADMIN && !queries.userId) {
      throw new BadRequestException(
        '관리자는 유저 정보를 조회하기 위해 userId 쿼리파라미터가 필수입니다.',
      );
    }

    const userEntity = await this.userRepository.findOne({
      where: {
        id: role === RoleEnum.ADMIN ? queries.userId : user.sub,
      },
      relations: { companies: true },
    });

    if (!userEntity) {
      throw new NotFoundException(
        `해당 유저가 존재하지 않습니다. id=${user.sub}`,
      );
    }

    return new ResponseDto(
      plainToInstance(
        InfoUserResponseDto,
        {
          ...userEntity,
          tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),
        },
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  async findAll(queries: QueryUserRequestDto) {
    /* role 은 AND 연산하며, search 키워드를 통해 검색되는 WHERE 조건은 OR 연산한다. */
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.role != :role', { role: RoleEnum.ADMIN })
      .andWhere(
        new Brackets((qb) => {
          // const encTel = queries.search
          //   ? await CipherUtils.encryptWithAES256CTR(queries.search)
          //   : undefined;
          qb.where('user.username LIKE :search', {
            search: `%${queries.search ?? ''}%`,
          }).orWhere('user.name LIKE :search', {
            search: `%${queries.search ?? ''}%`,
          });
          // .orWhere('user.tel LIKE :search', {
          //   search: encTel ? `%${encTel}%` : '',
          // });
        }),
      )
      .orderBy('id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await queryBuilder.getManyAndCount();
    console.log(queryBuilder.getParameters());

    const entitiesWithTelParsed = await Promise.all(
      entities.map(async (entity) => {
        const telParsed = await CipherUtils.decryptWithAES256CTR(entity.tel);

        return {
          ...entity,
          tel: telParsed,
        };
      }),
    );

    return new ResponseDto(
      plainToInstance(InfoUserResponseDto, entitiesWithTelParsed, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  /**
   * 관리자가 유저 정보를 수정한다.
   * @param requestDto
   */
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
