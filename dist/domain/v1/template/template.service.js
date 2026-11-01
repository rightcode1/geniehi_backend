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
exports.TemplateService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const template_entity_1 = require("./entities/template.entity");
const template_response_dto_1 = require("./dto/res/template-response.dto");
const response_dto_1 = require("../../../shared/dto/response.dto");
let TemplateService = class TemplateService {
    constructor(templateRepository) {
        this.templateRepository = templateRepository;
    }
    applyLocationFilter(qb, latitude, longitude) {
        qb.andWhere(`6371000 * acos(LEAST(1, GREATEST(-1,
        cos(radians(:myLat)) * cos(radians(template.latitude::float8))
          * cos(radians(template.longitude::float8) - radians(:myLng))
        + sin(radians(:myLat)) * sin(radians(template.latitude::float8))
      ))) <= template.distance`, { myLat: latitude, myLng: longitude });
    }
    applyRegionFilter(qb, region) {
        const value = (region ?? '').trim();
        if (!value)
            return;
        if (value === '제주도 전체') {
            qb.andWhere('discountCompany.address LIKE :jejuAll', {
                jejuAll: '%제주%',
            });
            return;
        }
        if (value.includes('제주') && value.includes('서귀포')) {
            qb.andWhere('discountCompany.address LIKE :jeju AND discountCompany.address LIKE :city', {
                jeju: '%제주%',
                city: '%서귀포시%',
            });
            return;
        }
        if (value.includes('제주') && value.includes('제주시')) {
            qb.andWhere('discountCompany.address LIKE :jeju AND discountCompany.address LIKE :city', {
                jeju: '%제주%',
                city: '%제주시%',
            });
            return;
        }
        const tokens = value.split(/\s+/).filter(Boolean);
        tokens.forEach((token, index) => {
            qb.andWhere(`discountCompany.address LIKE :regionToken${index}`, {
                [`regionToken${index}`]: `%${token}%`,
            });
        });
    }
    async create(dto) {
        const saved = await this.templateRepository.save(dto.toEntity());
        if (dto.discountIds?.length) {
            await this.templateRepository
                .createQueryBuilder()
                .relation(template_entity_1.Template, 'discounts')
                .of(saved.id)
                .add(dto.discountIds);
        }
        const entity = await this.templateRepository.findOne({
            where: { id: saved.id },
            relations: {
                discounts: {
                    images: true,
                    company: true,
                },
            },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(template_response_dto_1.TemplateResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const { skip, take } = queries.getPagingProps();
        const qb = this.templateRepository
            .createQueryBuilder('template')
            .leftJoinAndSelect('template.discounts', 'discounts')
            .leftJoinAndSelect('discounts.images', 'discountImages')
            .leftJoinAndSelect('discounts.company', 'discountCompany')
            .skip(skip)
            .take(take)
            .orderBy('template.priority', 'DESC')
            .addOrderBy('template.id', 'DESC')
            .distinct(true);
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('template.title LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('template.diff LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        if (queries.latitude != null && queries.longitude != null) {
            this.applyLocationFilter(qb, queries.latitude, queries.longitude);
        }
        else {
            this.applyRegionFilter(qb, queries.region);
        }
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(template_response_dto_1.TemplateResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.templateRepository.findOne({
            where: { id },
            relations: {
                discounts: {
                    images: true,
                    company: true,
                },
            },
        });
        if (!entity)
            throw new common_1.NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(template_response_dto_1.TemplateResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, dto) {
        const exists = await this.templateRepository.findOne({ where: { id } });
        if (!exists) {
            throw new common_1.NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);
        }
        const updateData = {};
        if (dto.priority !== undefined)
            updateData.priority = dto.priority;
        if (dto.title !== undefined)
            updateData.title = dto.title;
        if (dto.diff !== undefined)
            updateData.diff = dto.diff;
        if (dto.latitude !== undefined)
            updateData.latitude = dto.latitude;
        if (dto.longitude !== undefined)
            updateData.longitude = dto.longitude;
        if (dto.distance !== undefined)
            updateData.distance = dto.distance;
        if (dto.active !== undefined)
            updateData.active = dto.active;
        if (Object.keys(updateData).length > 0) {
            await this.templateRepository.update(id, updateData);
        }
        if (dto.discountIds !== undefined) {
            const nextIds = (dto.discountIds ?? []).map(Number).filter((v) => v > 0);
            const current = await this.templateRepository.findOne({
                where: { id },
                relations: { discounts: true },
            });
            const currentIds = (current?.discounts ?? []).map((d) => d.id);
            if (currentIds.length > 0) {
                await this.templateRepository
                    .createQueryBuilder()
                    .relation(template_entity_1.Template, 'discounts')
                    .of(id)
                    .remove(currentIds);
            }
            if (nextIds.length > 0) {
                await this.templateRepository
                    .createQueryBuilder()
                    .relation(template_entity_1.Template, 'discounts')
                    .of(id)
                    .add(nextIds);
            }
        }
        const updated = await this.templateRepository.findOne({
            where: { id },
            relations: {
                discounts: { images: true, company: true },
            },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(template_response_dto_1.TemplateResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.templateRepository.findOne({
            where: { id },
            relations: {
                discounts: {
                    images: true,
                    company: true,
                },
            },
        });
        if (!entity)
            throw new common_1.NotFoundException(`해당 템플릿을 찾을 수 없습니다. id=${id}`);
        await this.templateRepository.softRemove(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(template_response_dto_1.TemplateResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.TemplateService = TemplateService;
exports.TemplateService = TemplateService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(template_entity_1.Template)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TemplateService);
//# sourceMappingURL=template.service.js.map