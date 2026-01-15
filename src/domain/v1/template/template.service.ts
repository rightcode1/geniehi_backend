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
  async update(id: number, dto: UpdateTemplateRequestDto) {
    const exists = await this.templateRepository.findOne({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);
    }

    // ✅ 엔티티 컬럼만 명시적으로 구성 (ESLint 완전 통과)
    const updateData: Partial<Template> = {};

    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.diff !== undefined) updateData.diff = dto.diff;
    if (dto.latitude !== undefined) updateData.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateData.longitude = dto.longitude;
    if (dto.distance !== undefined) updateData.distance = dto.distance;
    if (dto.active !== undefined) updateData.active = dto.active;

    await this.templateRepository.update(id, updateData);

    // ✅ N:M 관계 처리
    if (dto.discountIds !== undefined) {
      await this.templateRepository
        .createQueryBuilder()
        .relation(Template, 'discounts')
        .of(id)
        .set(dto.discountIds);
    }

    const updated = await this.templateRepository.findOne({
      where: { id },
      relations: { discounts: { images: true, company: true } },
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
