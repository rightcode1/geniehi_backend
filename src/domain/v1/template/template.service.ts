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

    // ✅ 선택된 할인들을 조인 테이블에 추가
    if (dto.discountIds?.length) {
      await this.templateRepository
        .createQueryBuilder()
        .relation(Template, 'discounts')
        .of(saved.id)
        .add(dto.discountIds); // 생성 직후라 add 사용 (set도 가능)
    }

    const entity = await this.templateRepository.findOne({
      where: { id: saved.id },
      relations: { discounts: true },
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
      .skip(skip)
      .take(take)
      .orderBy('template.priority', 'DESC')
      .addOrderBy('template.id', 'DESC')
      .addOrderBy('discounts.priority', 'DESC'); // (옵션) 할인 우선순위

    if (queries.search) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('template.title LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('template.diff  LIKE :search', {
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
      relations: { discounts: true },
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
    if (!exists)
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);

    await this.templateRepository.update(id, dto);

    // ✅ discountIds가 온 경우 전체를 교체(set) — 기존/신규 자동 처리
    if (dto.discountIds) {
      await this.templateRepository
        .createQueryBuilder()
        .relation(Template, 'discounts')
        .of(id)
        .set(dto.discountIds); // undefined면 skip, []면 모두 해제
    }

    const updated = await this.templateRepository.findOne({
      where: { id },
      relations: { discounts: true },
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
      relations: { discounts: true },
    });
    if (!entity)
      throw new NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);

    // (선택) 연결 해제 후 삭제하고 싶다면:
    // await this.templateRepository
    //   .createQueryBuilder()
    //   .relation(Template, 'discounts')
    //   .of(id)
    //   .set([]);

    await this.templateRepository.softRemove(entity);

    return new ResponseDto(
      plainToInstance(TemplateResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
