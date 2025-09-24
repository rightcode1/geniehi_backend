import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';

import { Banner } from './entities/banner.entity';
import { BannerImage } from './entities/banner-image.entity';

import { BannerResponseDto } from './dto/res/banner-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

@Injectable()
export class BannerService {
  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
    @InjectRepository(BannerImage)
    private readonly bannerImageRepository: Repository<BannerImage>,
  ) {}

  async create(requestDto: CreateBannerRequestDto) {
    // ✅ Company 검증 제거
    const saved = await this.bannerRepository.save(requestDto.toEntity());

    const entity = await this.bannerRepository.findOne({
      where: { id: saved.id },
      relations: { images: true }, // ✅ company 제거
    });

    return new ResponseDto(
      plainToInstance(BannerResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(queries: QueryFindAllBannerRequestDto) {
    const qb = this.bannerRepository
      .createQueryBuilder('banner')
      .leftJoinAndSelect('banner.images', 'images') // ✅ company 조인 제거
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('banner.id', 'DESC');

    // ✅ companyId 필터 제거

    // active 필터 (true/false 둘 다 허용)
    if (typeof (queries as any).active !== 'undefined') {
      qb.andWhere('banner.active = :active', { active: (queries as any).active });
    }

    if (queries.search) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('banner.name LIKE :search', { search: `%${queries.search}%` })
            .orWhere('banner.diff LIKE :search', { search: `%${queries.search}%` });
          // ✅ company.name 검색 제거
        }),
      );
    }

    const [entities, totalCount] = await qb.getManyAndCount();

    return new ResponseDto(
      plainToInstance(BannerResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async findOne(id: number) {
    const entity = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true }, // ✅ company 제거
    });
    if (!entity) {
      throw new NotFoundException(
        '해당하는 광고 배너를 찾을 수 없습니다. id=' + id,
      );
    }

    return new ResponseDto(
      plainToInstance(BannerResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async update(id: number, requestDto: UpdateBannerRequestDto) {
    const exists = await this.bannerRepository.findOne({ where: { id } });
    if (!exists) {
      throw new NotFoundException(
        '해당하는 광고 배너를 찾을 수 없습니다. id=' + id,
      );
    }

    await this.bannerRepository.update(id, requestDto);

    const updated = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true }, // ✅ company 제거
    });

    return new ResponseDto(
      plainToInstance(BannerResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async registerFiles(bannerId: number, files: Express.MulterS3.File[]) {
    const banner = await this.bannerRepository.findOneBy({ id: bannerId });
    if (!banner) {
      throw new NotFoundException(
        `해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`,
      );
    }
    if (!files || files.length === 0) {
      throw new BadRequestException('파일을 등록해주세요.');
    }

    const fileEntities = files.map((file) => {
      const img = new BannerImage();
      img.bannerId = bannerId;
      img.url = (file as any).location ?? (file as any).key ?? '';
      img.name = file.originalname;
      img.size = file.size;
      img.type = (file as any).mimetype ?? (file as any).contentType ?? null;
      return img;
    });

    await this.bannerImageRepository
      .createQueryBuilder()
      .insert()
      .into(BannerImage)
      .values(fileEntities)
      .execute();

    return new ResponseDto();
  }

  async removeFile(id: number) {
    const entity = await this.bannerImageRepository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(
        `해당하는 배너 이미지를 찾을 수 없습니다. id=${id}`,
      );
    }

    await this.bannerImageRepository.softRemove(entity);
    return new ResponseDto();
  }

  async remove(id: number) {
    const entity = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true }, // ✅ company 제거
    });
    if (!entity) {
      throw new NotFoundException(
        '해당하는 광고 배너를 찾을 수 없습니다. id=' + id,
      );
    }

    await this.bannerRepository.softRemove(entity);

    return new ResponseDto(
      plainToInstance(BannerResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
