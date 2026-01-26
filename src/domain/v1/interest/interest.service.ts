import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { UpdateInterestChoiceRequestDto } from './dto/req/update-interest-choice-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Interest } from './entities/interest.entity';
import { Brackets, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
import dayjs from 'dayjs';

@Injectable()
export class InterestService {
  constructor(
    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,
  ) {}

  async create(
    userId: number | undefined,
    requestDto: CreateInterestRequestDto,
  ) {
    if (!requestDto.token) {
      throw new BadRequestException('token은 필수입니다.');
    }

    if (requestDto.isChoice === true) {
      await this.interestRepository
        .createQueryBuilder()
        .update(Interest)
        .set({ isChoice: false })
        .where('token = :token', { token: requestDto.token })
        .execute();
    }

    const entity = await this.interestRepository.save(
      requestDto.toEntity(userId),
    );

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async updateChoiceByToken(
    id: number,
    token: string,
    requestDto: UpdateInterestChoiceRequestDto,
  ) {
    if (!token) {
      throw new BadRequestException('token은 필수입니다.');
    }
    const entity = await this.interestRepository.findOne({
      where: { id, token },
    });
    if (!entity) {
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    }
    if (requestDto.isChoice === true) {
      await this.interestRepository
        .createQueryBuilder()
        .update(Interest)
        .set({ isChoice: false })
        .where('token = :token', { token })
        .execute();
    }
    await this.interestRepository.update(id, {
      isChoice: requestDto.isChoice,
    });
    await entity.reload();
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  // findAll/findOne/update/remove는 기존 그대로 사용 가능
  async findAll(queries: QueryFindAllInterestRequestDto) {
    const qb = this.interestRepository.createQueryBuilder('interest').where(
      new Brackets((and) => {
        if (queries.startDate && !queries.endDate) {
          and.where('interest.createdAt >= :startDate', {
            startDate: dayjs(queries.startDate).startOf('day').toDate(),
          });
        } else if (!queries.startDate && queries.endDate) {
          and.where('interest.createdAt <= :endDate', {
            endDate: dayjs(queries.endDate).endOf('day').toDate(),
          });
        } else if (queries.startDate && queries.endDate) {
          and.where('interest.createdAt BETWEEN :startDate AND :endDate', {
            startDate: dayjs(queries.startDate).startOf('day').toDate(),
            endDate: dayjs(queries.endDate).endOf('day').toDate(),
          });
        }
      }),
    );

    if (queries.token)
      qb.andWhere('interest.token = :token', { token: queries.token });
    if (queries.category)
      qb.andWhere('interest.category = :category', {
        category: queries.category,
      });
    if (queries.region)
      qb.andWhere('interest.region = :region', { region: queries.region });

    if (queries.search) {
      qb.andWhere(
        new Brackets((or) => {
          or.where('interest.category LIKE :search', {
            search: `%${queries.search}%`,
          })
            .orWhere('interest.region LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('interest.token LIKE :search', {
              search: `%${queries.search}%`,
            }); // ✅ 비회원 관리 검색에 유용
        }),
      );
    }

    qb.orderBy('interest.id', 'DESC')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take);

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(InterestResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.interestRepository.findOne({ where: { id } });
    if (!entity)
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateInterestRequestDto) {
    const entity = await this.interestRepository.findOneBy({ id });
    if (!entity)
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    await this.interestRepository.update(id, requestDto);
    await entity.reload();
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async removeByToken(id: number, token: string) {
    if (!token) {
      throw new BadRequestException('token은 필수입니다.');
    }
    const entity = await this.interestRepository.findOne({
      where: { id, token },
    });
    if (!entity) {
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    }
    if (entity.isChoice) {
      throw new BadRequestException(
        '대표 관심은 삭제할 수 없습니다. 다른 지역을 선택해주세요.',
      );
    }
    await entity.softRemove({ reload: true });
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(id: number) {
    const entity = await this.interestRepository.findOneBy({ id });
    if (!entity)
      throw new NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
    await entity.softRemove({ reload: true });
    return new ResponseDto(
      plainToInstance(InterestResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
