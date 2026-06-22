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

  private applyRegionFilter(qb: any, region?: string) {
    const value = (region ?? '').trim();
    if (!value) return;

    if (value === '제주도 전체') {
      qb.andWhere(
        '(banner.name LIKE :jejuAll OR banner.diff LIKE :jejuAll)',
        { jejuAll: '%제주%' },
      );
      return;
    }

    if (value.includes('제주') && value.includes('서귀포')) {
      qb.andWhere(
        '((banner.name LIKE :jeju OR banner.diff LIKE :jeju) AND (banner.name LIKE :city OR banner.diff LIKE :city))',
        { jeju: '%제주%', city: '%서귀포시%' },
      );
      return;
    }

    if (value.includes('제주') && value.includes('제주시')) {
      qb.andWhere(
        '((banner.name LIKE :jeju OR banner.diff LIKE :jeju) AND (banner.name LIKE :city OR banner.diff LIKE :city))',
        { jeju: '%제주%', city: '%제주시%' },
      );
      return;
    }

    const tokens = value.split(/\s+/).filter(Boolean);
    tokens.forEach((token, index) => {
      qb.andWhere(
        `(banner.name LIKE :regionToken${index} OR banner.diff LIKE :regionToken${index})`,
        { [`regionToken${index}`]: `%${token}%` },
      );
    });
  }

  async create(dto: CreateBannerRequestDto) {
    const saved = await this.bannerRepository.save(dto.toEntity());
    const entity = await this.bannerRepository.findOne({
      where: { id: saved.id },
      relations: { images: true, thumbnail: true },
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
      .leftJoinAndSelect('banner.images', 'images')
      .leftJoinAndSelect('banner.thumbnail', 'thumbnail')
      .skip(queries.getPagingProps().skip)
      .take(queries.getPagingProps().take)
      .orderBy('banner.id', 'DESC');

    // active 필터 (문자/불리언 모두 대응)
    const hasActive = (queries as any).active !== undefined;
    if (hasActive) {
      const active =
        typeof (queries as any).active === 'string'
          ? (queries as any).active === 'true'
          : (queries as any).active;
      qb.andWhere('banner.active = :active', { active });
    }

    if (queries.search) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('banner.name LIKE :search', {
              search: `%${queries.search}%`,
            })
            .orWhere('banner.diff LIKE :search', {
              search: `%${queries.search}%`,
            });
        }),
      );
    }

    this.applyRegionFilter(qb, queries.region);

    const [entities, totalCount] = await qb.getManyAndCount();
    return new ResponseDto(
      plainToInstance(BannerResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
      queries.getMeta(totalCount),
    );
  }

  async incrementImpression(id: number) {
    const entity = await this.bannerRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`배너를 찾을 수 없습니다. id=${id}`);
    await this.bannerRepository.increment({ id }, 'impressionCount', 1);
    const updated = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true, thumbnail: true },
    });
    return new ResponseDto(
      plainToInstance(BannerResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async incrementClick(id: number) {
    const entity = await this.bannerRepository.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`배너를 찾을 수 없습니다. id=${id}`);
    await this.bannerRepository.increment({ id }, 'clickCount', 1);
    const updated = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true, thumbnail: true },
    });
    return new ResponseDto(
      plainToInstance(BannerResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findOne(id: number) {
    const entity = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true, thumbnail: true },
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

  async update(id: number, dto: UpdateBannerRequestDto) {
    const exists = await this.bannerRepository.findOne({ where: { id } });
    if (!exists) {
      throw new NotFoundException(
        '해당하는 광고 배너를 찾을 수 없습니다. id=' + id,
      );
    }
    await this.bannerRepository.update(id, dto);

    const updated = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true, thumbnail: true },
    });

    return new ResponseDto(
      plainToInstance(BannerResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /** 다중 이미지 업로드 */
  async registerFiles(bannerId: number, files: Express.MulterS3.File[]) {
    const banner = await this.bannerRepository.findOne({
      where: { id: bannerId },
      relations: { thumbnail: true },
    });
    if (!banner) {
      throw new NotFoundException(
        `해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`,
      );
    }
    if (!files || files.length === 0) {
      throw new BadRequestException('파일을 등록해주세요.');
    }

    const images = files.map((file) =>
      this.bannerImageRepository.create({
        bannerId,
        url: (file as any).location ?? (file as any).key ?? '',
        name: file.originalname,
        size: file.size,
        type: (file as any).mimetype ?? (file as any).contentType ?? null,
      }),
    );

    const saved = await this.bannerImageRepository.save(images);

    // 썸네일이 아직 없으면 첫 번째 업로드 이미지를 썸네일로 지정
    if (!banner.thumbnail && saved.length > 0) {
      await this.bannerRepository.update(bannerId, { thumbnail: saved[0] });
    }

    return new ResponseDto();
  }

  /** 썸네일 업로드(단일) + 지정 */
  async registerThumbnail(bannerId: number, file: Express.MulterS3.File) {
    const banner = await this.bannerRepository.findOne({
      where: { id: bannerId },
    });
    if (!banner) {
      throw new NotFoundException(
        `해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`,
      );
    }
    if (!file) {
      throw new BadRequestException('썸네일 파일을 업로드해주세요.');
    }

    const img = await this.bannerImageRepository.save(
      this.bannerImageRepository.create({
        bannerId,
        url: (file as any).location ?? (file as any).key ?? '',
        name: file.originalname,
        size: file.size,
        type: (file as any).mimetype ?? (file as any).contentType ?? null,
      }),
    );

    await this.bannerRepository.update(bannerId, { thumbnail: img });
    return new ResponseDto();
  }

  /** 기존 이미지로 썸네일 지정 */
  async setThumbnail(bannerId: number, imageId: number) {
    const [banner, image] = await Promise.all([
      this.bannerRepository.findOne({ where: { id: bannerId } }),
      this.bannerImageRepository.findOne({ where: { id: imageId } }),
    ]);
    if (!banner) {
      throw new NotFoundException(`배너를 찾을 수 없습니다. id=${bannerId}`);
    }
    if (!image || image.bannerId !== bannerId) {
      throw new BadRequestException('해당 배너의 이미지가 아닙니다.');
    }
    await this.bannerRepository.update(bannerId, { thumbnail: image });
    return new ResponseDto();
  }

  /** 썸네일 해제 */
  async clearThumbnail(bannerId: number) {
    const banner = await this.bannerRepository.findOne({
      where: { id: bannerId },
    });
    if (!banner)
      throw new NotFoundException(`배너를 찾을 수 없습니다. id=${bannerId}`);
    await this.bannerRepository.update(bannerId, { thumbnail: null as any });
    return new ResponseDto();
  }

  /** 이미지 삭제(단건) */
  async removeFile(imageId: number) {
    const entity = await this.bannerImageRepository.findOne({
      where: { id: imageId },
      relations: { banner: true },
    });
    if (!entity) {
      throw new NotFoundException(
        `해당하는 배너 이미지를 찾을 수 없습니다. id=${imageId}`,
      );
    }

    // 썸네일이 이 이미지였다면 썸네일 해제
    const banner = await this.bannerRepository.findOne({
      where: { id: entity.bannerId },
      relations: { thumbnail: true },
    });
    if (banner?.thumbnail?.id === imageId) {
      await this.bannerRepository.update(entity.bannerId, {
        thumbnail: null as any,
      });
    }

    await this.bannerImageRepository.softRemove(entity);
    return new ResponseDto();
  }

  /** 배너 삭제 */
  async remove(id: number) {
    const entity = await this.bannerRepository.findOne({
      where: { id },
      relations: { images: true, thumbnail: true },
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
