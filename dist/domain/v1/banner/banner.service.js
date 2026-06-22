"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BannerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const banner_entity_1 = require("./entities/banner.entity");
const banner_image_entity_1 = require("./entities/banner-image.entity");
const banner_response_dto_1 = require("./dto/res/banner-response.dto");
const response_dto_1 = require("../../../shared/dto/response.dto");
let BannerService = class BannerService {
    constructor(bannerRepository, bannerImageRepository) {
        this.bannerRepository = bannerRepository;
        this.bannerImageRepository = bannerImageRepository;
    }
    applyRegionFilter(qb, region) {
        const value = (region ?? '').trim();
        if (!value)
            return;
        if (value === '제주도 전체') {
            qb.andWhere('(banner.name LIKE :jejuAll OR banner.diff LIKE :jejuAll)', { jejuAll: '%제주%' });
            return;
        }
        if (value.includes('제주') && value.includes('서귀포')) {
            qb.andWhere('((banner.name LIKE :jeju OR banner.diff LIKE :jeju) AND (banner.name LIKE :city OR banner.diff LIKE :city))', { jeju: '%제주%', city: '%서귀포시%' });
            return;
        }
        if (value.includes('제주') && value.includes('제주시')) {
            qb.andWhere('((banner.name LIKE :jeju OR banner.diff LIKE :jeju) AND (banner.name LIKE :city OR banner.diff LIKE :city))', { jeju: '%제주%', city: '%제주시%' });
            return;
        }
        const tokens = value.split(/\s+/).filter(Boolean);
        tokens.forEach((token, index) => {
            qb.andWhere(`(banner.name LIKE :regionToken${index} OR banner.diff LIKE :regionToken${index})`, { [`regionToken${index}`]: `%${token}%` });
        });
    }
    async create(dto) {
        const saved = await this.bannerRepository.save(dto.toEntity());
        const entity = await this.bannerRepository.findOne({
            where: { id: saved.id },
            relations: { images: true, thumbnail: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const qb = this.bannerRepository
            .createQueryBuilder('banner')
            .leftJoinAndSelect('banner.images', 'images')
            .leftJoinAndSelect('banner.thumbnail', 'thumbnail')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .orderBy('banner.id', 'DESC');
        const hasActive = queries.active !== undefined;
        if (hasActive) {
            const active = typeof queries.active === 'string'
                ? queries.active === 'true'
                : queries.active;
            qb.andWhere('banner.active = :active', { active });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('banner.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('banner.diff LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        this.applyRegionFilter(qb, queries.region);
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async incrementImpression(id) {
        const entity = await this.bannerRepository.findOne({ where: { id } });
        if (!entity)
            throw new common_1.NotFoundException(`배너를 찾을 수 없습니다. id=${id}`);
        await this.bannerRepository.increment({ id }, 'impressionCount', 1);
        const updated = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true, thumbnail: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async incrementClick(id) {
        const entity = await this.bannerRepository.findOne({ where: { id } });
        if (!entity)
            throw new common_1.NotFoundException(`배너를 찾을 수 없습니다. id=${id}`);
        await this.bannerRepository.increment({ id }, 'clickCount', 1);
        const updated = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true, thumbnail: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async findOne(id) {
        const entity = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true, thumbnail: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 광고 배너를 찾을 수 없습니다. id=' + id);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, dto) {
        const exists = await this.bannerRepository.findOne({ where: { id } });
        if (!exists) {
            throw new common_1.NotFoundException('해당하는 광고 배너를 찾을 수 없습니다. id=' + id);
        }
        await this.bannerRepository.update(id, dto);
        const updated = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true, thumbnail: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async registerFiles(bannerId, files) {
        const banner = await this.bannerRepository.findOne({
            where: { id: bannerId },
            relations: { thumbnail: true },
        });
        if (!banner) {
            throw new common_1.NotFoundException(`해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`);
        }
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('파일을 등록해주세요.');
        }
        const images = files.map((file) => this.bannerImageRepository.create({
            bannerId,
            url: file.location ?? file.key ?? '',
            name: file.originalname,
            size: file.size,
            type: file.mimetype ?? file.contentType ?? null,
        }));
        const saved = await this.bannerImageRepository.save(images);
        if (!banner.thumbnail && saved.length > 0) {
            await this.bannerRepository.update(bannerId, { thumbnail: saved[0] });
        }
        return new response_dto_1.ResponseDto();
    }
    async registerThumbnail(bannerId, file) {
        const banner = await this.bannerRepository.findOne({
            where: { id: bannerId },
        });
        if (!banner) {
            throw new common_1.NotFoundException(`해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`);
        }
        if (!file) {
            throw new common_1.BadRequestException('썸네일 파일을 업로드해주세요.');
        }
        const img = await this.bannerImageRepository.save(this.bannerImageRepository.create({
            bannerId,
            url: file.location ?? file.key ?? '',
            name: file.originalname,
            size: file.size,
            type: file.mimetype ?? file.contentType ?? null,
        }));
        await this.bannerRepository.update(bannerId, { thumbnail: img });
        return new response_dto_1.ResponseDto();
    }
    async setThumbnail(bannerId, imageId) {
        const [banner, image] = await Promise.all([
            this.bannerRepository.findOne({ where: { id: bannerId } }),
            this.bannerImageRepository.findOne({ where: { id: imageId } }),
        ]);
        if (!banner) {
            throw new common_1.NotFoundException(`배너를 찾을 수 없습니다. id=${bannerId}`);
        }
        if (!image || image.bannerId !== bannerId) {
            throw new common_1.BadRequestException('해당 배너의 이미지가 아닙니다.');
        }
        await this.bannerRepository.update(bannerId, { thumbnail: image });
        return new response_dto_1.ResponseDto();
    }
    async clearThumbnail(bannerId) {
        const banner = await this.bannerRepository.findOne({
            where: { id: bannerId },
        });
        if (!banner)
            throw new common_1.NotFoundException(`배너를 찾을 수 없습니다. id=${bannerId}`);
        await this.bannerRepository.update(bannerId, { thumbnail: null });
        return new response_dto_1.ResponseDto();
    }
    async removeFile(imageId) {
        const entity = await this.bannerImageRepository.findOne({
            where: { id: imageId },
            relations: { banner: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 배너 이미지를 찾을 수 없습니다. id=${imageId}`);
        }
        const banner = await this.bannerRepository.findOne({
            where: { id: entity.bannerId },
            relations: { thumbnail: true },
        });
        if (banner?.thumbnail?.id === imageId) {
            await this.bannerRepository.update(entity.bannerId, {
                thumbnail: null,
            });
        }
        await this.bannerImageRepository.softRemove(entity);
        return new response_dto_1.ResponseDto();
    }
    async remove(id) {
        const entity = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true, thumbnail: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 광고 배너를 찾을 수 없습니다. id=' + id);
        }
        await this.bannerRepository.softRemove(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.BannerService = BannerService;
exports.BannerService = BannerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(banner_entity_1.Banner)),
    __param(1, (0, typeorm_1.InjectRepository)(banner_image_entity_1.BannerImage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], BannerService);
//# sourceMappingURL=banner.service.js.map