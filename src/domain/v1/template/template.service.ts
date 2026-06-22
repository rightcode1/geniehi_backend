import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { CreateTemplateRequestDto } from './dto/req/create-template-request.dto';
import { UpdateTemplateRequestDto } from './dto/req/update-template-request.dto';
import { QueryFindAllTemplateRequestDto } from './dto/req/query-find-all-template-request.dto';

import { Template } from './entities/template.entity';
import { TemplateResponseDto } from './dto/res/template-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(Template)
    private readonly templateRepository: Repository<Template>,
  ) {}

  private applyRegionFilter(qb: any, region?: string) {
    const value = (region ?? '').trim();
    if (!value) return;

    if (value === '제주도 전체') {
      qb.andWhere('discountCompany.address LIKE :jejuAll', {
        jejuAll: '%제주%',
      });
      return;
    }

    if (value.includes('제주') && value.includes('서귀포')) {
      qb.andWhere(
        'discountCompany.address LIKE :jeju AND discountCompany.address LIKE :city',
        {
          jeju: '%제주%',
          city: '%서귀포시%',
        },
      );
      return;
    }

    if (value.includes('제주') && value.includes('제주시')) {
      qb.andWhere(
        'discountCompany.address LIKE :jeju AND discountCompany.address LIKE :city',
        {
          jeju: '%제주%',
          city: '%제주시%',
        },
      );
      return;
    }

    const tokens = value.split(/\s+/).filter(Boolean);
    tokens.forEach((token, index) => {
      qb.andWhere(`discountCompany.address LIKE :regionToken${index}`, {
        [`regionToken${index}`]: `%${token}%`,
      });
    });
  }

  /** 템플릿 생성 */
  async create(
    dto: CreateTemplateRequestDto,
  ): Promise<ResponseDto<TemplateResponseDto>> {
    const saved = await this.templateRepository.save(dto.toEntity());

    // 선택 할인 연결
    if (dto.discountIds?.length) {
      await this.templateRepository
        .createQueryBuilder()
        .relation(Template, 'discounts')
        .of(saved.id)
        .add(dto.discountIds);
    }

    // ✅ discounts.images(+ company)까지 로드
    const entity = await this.templateRepository.findOne({
      where: { id: saved.id },
      relations: {
        discounts: {
          images: true,
          company: true, // 필요 없으면 제거
        },
      },
    });

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** 템플릿 목록 조회 (검색/페이징) */
  async findAll(
    queries: QueryFindAllTemplateRequestDto,
  ): Promise<ResponseDto<TemplateResponseDto[]>> {
    const { skip, take } = queries.getPagingProps();

    const qb = this.templateRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.discounts', 'discounts')
      // ✅ 할인 이미지/회사까지 조인
      .leftJoinAndSelect('discounts.images', 'discountImages')
      .leftJoinAndSelect('discounts.company', 'discountCompany')
      .skip(skip)
      .take(take)
      .orderBy('template.priority', 'DESC')
      .addOrderBy('template.id', 'DESC')
      // .addOrderBy('discounts.priority', 'DESC') // 컬럼 있으면 사용
      .distinct(true); // ✅ 다중 조인으로 인한 중복 템플릿 방지

    if (queries.search) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('template.title LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('template.diff LIKE :search', {
              search: `%${queries.search}%`,
            });
        }),
      );
    }

    this.applyRegionFilter(qb, queries.region);

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  /** 템플릿 단건 조회 */
  async findOne(id: number): Promise<ResponseDto<TemplateResponseDto>> {
    const entity = await this.templateRepository.findOne({
      where: { id },
      relations: {
        discounts: {
          images: true,
          company: true, // 필요 없으면 제거
        },
      },
    });
    if (!entity)
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** 템플릿 수정 (+ 선택 할인 재지정) */
  async update(
    id: number,
    dto: UpdateTemplateRequestDto,
  ): Promise<ResponseDto<TemplateResponseDto>> {
    const exists = await this.templateRepository.findOne({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);
    }

    // ✅ 1) 엔티티 컬럼만 업데이트 (discountIds 제외)
    const updateData: Partial<Template> = {};
    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.diff !== undefined) updateData.diff = dto.diff;
    if (dto.latitude !== undefined) updateData.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateData.longitude = dto.longitude;
    if (dto.distance !== undefined) updateData.distance = dto.distance;
    if (dto.active !== undefined) updateData.active = dto.active;

    if (Object.keys(updateData).length > 0) {
      await this.templateRepository.update(id, updateData);
    }

    // ✅ 2) N:M 관계는 set() 말고 "remove + add"로 교체
    if (dto.discountIds !== undefined) {
      // (0 같은 값 방어: doc 예시가 [0]이라서 실제로 들어오면 DB에서 꼬일 수 있음)
      const nextIds = (dto.discountIds ?? []).map(Number).filter((v) => v > 0);

      // 현재 연결된 discount ids 조회
      const current = await this.templateRepository.findOne({
        where: { id },
        relations: { discounts: true },
      });

      const currentIds = (current?.discounts ?? []).map((d) => d.id);

      // 전부 해제
      if (currentIds.length > 0) {
        await this.templateRepository
          .createQueryBuilder()
          .relation(Template, 'discounts')
          .of(id)
          .remove(currentIds);
      }

      // 새로 추가
      if (nextIds.length > 0) {
        await this.templateRepository
          .createQueryBuilder()
          .relation(Template, 'discounts')
          .of(id)
          .add(nextIds);
      }
    }

    // ✅ 3) 최종 로드
    const updated = await this.templateRepository.findOne({
      where: { id },
      relations: {
        discounts: { images: true, company: true },
      },
    });

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** 템플릿 삭제 */
  async remove(id: number): Promise<ResponseDto<TemplateResponseDto>> {
    const entity = await this.templateRepository.findOne({
      where: { id },
      relations: {
        discounts: {
          images: true, // (선택)
          company: true, // (선택)
        },
      },
    });
    if (!entity)
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);

    await this.templateRepository.softRemove(entity);

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
