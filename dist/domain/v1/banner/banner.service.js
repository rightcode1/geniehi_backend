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
    async create(requestDto) {
        const saved = await this.bannerRepository.save(requestDto.toEntity());
        const entity = await this.bannerRepository.findOne({
            where: { id: saved.id },
            relations: { images: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const qb = this.bannerRepository
            .createQueryBuilder('banner')
            .leftJoinAndSelect('banner.images', 'images')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .orderBy('banner.id', 'DESC');
        if (typeof queries.active !== 'undefined') {
            qb.andWhere('banner.active = :active', { active: queries.active });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('banner.name LIKE :search', { search: `%${queries.search}%` })
                    .orWhere('banner.diff LIKE :search', { search: `%${queries.search}%` });
            }));
        }
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 광고 배너를 찾을 수 없습니다. id=' + id);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const exists = await this.bannerRepository.findOne({ where: { id } });
        if (!exists) {
            throw new common_1.NotFoundException('해당하는 광고 배너를 찾을 수 없습니다. id=' + id);
        }
        await this.bannerRepository.update(id, requestDto);
        const updated = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(banner_response_dto_1.BannerResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async registerFiles(bannerId, files) {
        const banner = await this.bannerRepository.findOneBy({ id: bannerId });
        if (!banner) {
            throw new common_1.NotFoundException(`해당하는 광고 배너를 찾을 수 없습니다. bannerId=${bannerId}`);
        }
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('파일을 등록해주세요.');
        }
        const fileEntities = files.map((file) => {
            const img = new banner_image_entity_1.BannerImage();
            img.bannerId = bannerId;
            img.url = file.location ?? file.key ?? '';
            img.name = file.originalname;
            img.size = file.size;
            img.type = file.mimetype ?? file.contentType ?? null;
            return img;
        });
        await this.bannerImageRepository
            .createQueryBuilder()
            .insert()
            .into(banner_image_entity_1.BannerImage)
            .values(fileEntities)
            .execute();
        return new response_dto_1.ResponseDto();
    }
    async removeFile(id) {
        const entity = await this.bannerImageRepository.findOne({ where: { id } });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 배너 이미지를 찾을 수 없습니다. id=${id}`);
        }
        await this.bannerImageRepository.softRemove(entity);
        return new response_dto_1.ResponseDto();
    }
    async remove(id) {
        const entity = await this.bannerRepository.findOne({
            where: { id },
            relations: { images: true },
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