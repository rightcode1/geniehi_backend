import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Discount } from './entities/discount.entity';
import { Brackets, Repository } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
import dayjs from 'dayjs';
import { CompanyImage } from '../company/entities/company-image.entity';
import { DiscountImage } from './entities/discount-image.entity';

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(DiscountImage)
    private readonly discountImageRepository: Repository<DiscountImage>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}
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

  async findAll(queries: QueryFindAllDiscountRequestDto) {
    const queryBuilder = this.discountRepository
      .createQueryBuilder('discount')
      .innerJoinAndSelect('discount.company', 'company')
      .leftJoinAndSelect('discount.images', 'images')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('discount.id', 'DESC');

    if (queries.companyId) {
      queryBuilder.andWhere('company.id = :companyId', {
        companyId: queries.companyId,
      });
    }

    if (queries.startDate && !queries.endDate) {
      queryBuilder.andWhere('discount.startDate >= :startDate', {
        startDate: queries.startDate,
      });
    } else if (!queries.startDate && queries.endDate) {
      queryBuilder.andWhere('discount.endDate <= :endDate', {
        endDate: dayjs(queries.endDate).endOf('day').toDate(),
      });
    } else if (queries.startDate && queries.endDate) {
      queryBuilder.andWhere(
        'discount.startDate BETWEEN :startDate AND :endDate',
        {
          startDate: queries.startDate,
          endDate: dayjs(queries.endDate).endOf('day').toDate(),
        },
      );
    }

    if (queries.category1) {
      queryBuilder.andWhere('discount.category1 LIKE :category1', {
        category1: `%${queries.category1}%`,
      });
    }

    if (queries.category2) {
      queryBuilder.andWhere('discount.category2 LIKE :category2', {
        category2: `%${queries.category2}%`,
      });
    }

    if (queries.search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('discount.name LIKE :search', {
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

    const [entities, totalCount] = await queryBuilder.getManyAndCount();

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.discountRepository.findOne({
      where: { id },
      relations: { company: true, images: true },
    });

    if (!entity) {
      throw new NotFoundException(
        '해당하는 할인 정보를 찾을 수 없습니다. id=' + id,
      );
    }

    return new ResponseDto(
      plainToInstance(DiscountResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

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

  async registerFiles(discountId: number, files: Express.MulterS3.File[]) {
    const discountEntity = await this.discountRepository.findOneBy({
      id: discountId,
    });

    if (!discountEntity) {
      throw new NotFoundException(
        `해당하는 할인 정보를 찾을 수 없습니다. discountId=${discountId}`,
      );
    }

    if (files.length === 0) {
      throw new BadRequestException('파일을 등록해주세요.');
    }

    /* 파일의 개수만큼의 이미지를 테이블에 등록한다. */
    const fileEntities = files.map((file) => {
      const imageEntity = new DiscountImage();
      imageEntity.discountId = discountId;
      imageEntity.url = file.location;
      imageEntity.name = file.originalname;
      imageEntity.size = file.size;
      imageEntity.type = file.contentType;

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
}
