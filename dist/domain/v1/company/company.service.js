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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const company_entity_1 = require("./entities/company.entity");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../user/entities/user.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const company_response_dto_1 = require("./dto/res/company-response.dto");
const dayjs_1 = __importDefault(require("dayjs"));
const company_image_entity_1 = require("./entities/company-image.entity");
const discount_entity_1 = require("../discount/entities/discount.entity");
const discount_stat_entity_1 = require("../discount/entities/discount-stat.entity");
const common_image_response_dto_1 = require("../../../shared/dto/common-image-response.dto");
const map_service_1 = require("../map/map.service");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
let CompanyService = class CompanyService {
    constructor(userRepository, companyRepository, companyImageRepository, discountRepository, discountStatRepository, couponRepository, mapService) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.companyImageRepository = companyImageRepository;
        this.discountRepository = discountRepository;
        this.discountStatRepository = discountStatRepository;
        this.couponRepository = couponRepository;
        this.mapService = mapService;
    }
    async fillCoordinatesFromAddress(payload, fallbackAddress, force = false) {
        const address = payload.address?.trim() || fallbackAddress?.trim();
        const hasCoordinates = typeof payload.latitude === 'number' &&
            !Number.isNaN(payload.latitude) &&
            typeof payload.longitude === 'number' &&
            !Number.isNaN(payload.longitude);
        if (!address || (!force && hasCoordinates)) {
            return payload;
        }
        const geocode = await this.mapService.resolveGeocode(address);
        return {
            ...payload,
            latitude: geocode.latitude,
            longitude: geocode.longitude,
        };
    }
    distanceKm(lat1, lon1, lat2, lon2) {
        const toRad = (value) => (value * Math.PI) / 180;
        const radius = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) *
                Math.cos(toRad(lat2)) *
                Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return radius * c;
    }
    async enrichCompanies(entities) {
        const companyIds = entities.map((e) => e.id);
        const discountCountMap = new Map();
        const couponCountMap = new Map();
        const impressionCountMap = new Map();
        const clickCountMap = new Map();
        if (companyIds.length > 0) {
            const discountCounts = await this.discountRepository
                .createQueryBuilder('d')
                .select('d.companyId', 'companyId')
                .addSelect('COUNT(*)', 'cnt')
                .where('d.companyId IN (:...ids)', { ids: companyIds })
                .groupBy('d.companyId')
                .getRawMany();
            for (const r of discountCounts) {
                discountCountMap.set(Number(r.companyId), Number(r.cnt));
            }
            const couponCounts = await this.couponRepository
                .createQueryBuilder('c')
                .select('c.companyId', 'companyId')
                .addSelect('COUNT(*)', 'cnt')
                .where('c.companyId IN (:...ids)', { ids: companyIds })
                .groupBy('c.companyId')
                .getRawMany();
            for (const r of couponCounts) {
                couponCountMap.set(Number(r.companyId), Number(r.cnt));
            }
            const statRows = await this.discountStatRepository
                .createQueryBuilder('s')
                .innerJoin(discount_entity_1.Discount, 'd', 'd.id = s.discountId')
                .select('d.companyId', 'companyId')
                .addSelect('SUM(s.impressionCount)', 'impressionCount')
                .addSelect('SUM(s.clickCount)', 'clickCount')
                .where('d.companyId IN (:...ids)', { ids: companyIds })
                .groupBy('d.companyId')
                .getRawMany();
            for (const r of statRows) {
                impressionCountMap.set(Number(r.companyId), Number(r.impressionCount) || 0);
                clickCountMap.set(Number(r.companyId), Number(r.clickCount) || 0);
            }
        }
        return (0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entities, {
            excludeExtraneousValues: true,
        }).map((c) => ({
            ...c,
            discountCount: discountCountMap.get(c.id) ?? 0,
            couponCount: couponCountMap.get(c.id) ?? 0,
            impressionCount: impressionCountMap.get(c.id) ?? 0,
            clickCount: clickCountMap.get(c.id) ?? 0,
        }));
    }
    async create(requestDto) {
        const userEntity = await this.userRepository.findOne({
            where: { id: requestDto.userId },
        });
        if (!userEntity) {
            throw new common_1.NotFoundException(`해당하는 유저를 찾을 수 없습니다. userId=${requestDto.userId}`);
        }
        const payload = await this.fillCoordinatesFromAddress({
            ...requestDto,
        }, undefined, true);
        const entity = await this.companyRepository.save(Object.assign(new company_entity_1.Company(), {
            ...payload,
            ownerName: payload.ownerName ?? userEntity.name ?? '',
            active: payload.active ?? false,
        }));
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const queryBuilder = this.companyRepository
            .createQueryBuilder('company')
            .leftJoinAndSelect('company.images', 'images')
            .innerJoin('company.user', 'owner')
            .where('owner.deletedAt IS NULL')
            .andWhere(new typeorm_2.Brackets((qb) => {
            if (queries.startDate && !queries.endDate) {
                qb.where('company.createdAt >= :startDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                });
            }
            else if (!queries.startDate && queries.endDate) {
                qb.where('company.createdAt <= :endDate', {
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
            else if (queries.startDate && queries.endDate) {
                qb.where('company.createdAt BETWEEN :startDate AND :endDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
        }))
            .andWhere(new typeorm_2.Brackets((qb) => {
            if (queries.search) {
                qb.where('company.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.description LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.address LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }
        }))
            .andWhere(new typeorm_2.Brackets((qb) => {
            if (queries.category) {
                qb.where('company.category = :category', {
                    category: queries.category,
                });
            }
        }))
            .addOrderBy('images.displayOrder', 'ASC')
            .orderBy('company.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await queryBuilder.getManyAndCount();
        const dto = await this.enrichCompanies(entities);
        return new response_dto_1.ResponseDto(dto, queries.getMeta(totalCount));
    }
    async findNearby(queries) {
        const radiusKm = Math.min(Math.max(queries.radiusKm ?? 10, 1), 100);
        const limit = Math.min(Math.max(queries.limit ?? 100, 1), 200);
        const latDelta = radiusKm / 111;
        const lngDelta = radiusKm /
            (111 * Math.max(Math.cos((queries.latitude * Math.PI) / 180), 0.01));
        const queryBuilder = this.companyRepository
            .createQueryBuilder('company')
            .leftJoinAndSelect('company.images', 'images')
            .where('company.latitude BETWEEN :minLat AND :maxLat', {
            minLat: queries.latitude - latDelta,
            maxLat: queries.latitude + latDelta,
        })
            .andWhere('company.longitude BETWEEN :minLng AND :maxLng', {
            minLng: queries.longitude - lngDelta,
            maxLng: queries.longitude + lngDelta,
        });
        queryBuilder.addOrderBy('images.displayOrder', 'ASC');
        if (queries.search) {
            queryBuilder.andWhere(new typeorm_2.Brackets((qb) => {
                qb.where('company.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.description LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.address LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        if (queries.category) {
            queryBuilder.andWhere('company.category = :category', {
                category: queries.category,
            });
        }
        const candidates = await queryBuilder.getMany();
        const nearby = candidates
            .map((company) => ({
            company,
            distanceKm: this.distanceKm(queries.latitude, queries.longitude, company.latitude, company.longitude),
        }))
            .filter((item) => item.distanceKm <= radiusKm)
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, limit)
            .map((item) => item.company);
        const dto = await this.enrichCompanies(nearby);
        return new response_dto_1.ResponseDto(dto);
    }
    async findOne(id) {
        const entity = await this.companyRepository.findOne({
            where: { id },
            relations: { images: true },
            order: { images: { displayOrder: 'ASC' } },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        const discountCount = await this.discountRepository.count({
            where: { companyId: entity.id },
        });
        const couponCount = await this.couponRepository.count({
            where: { companyId: entity.id },
        });
        const statRow = await this.discountStatRepository
            .createQueryBuilder('s')
            .innerJoin(discount_entity_1.Discount, 'd', 'd.id = s.discountId')
            .select('SUM(s.impressionCount)', 'impressionCount')
            .addSelect('SUM(s.clickCount)', 'clickCount')
            .where('d.companyId = :companyId', { companyId: entity.id })
            .getRawOne();
        const dto = (0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        });
        dto.discountCount = discountCount;
        dto.couponCount = couponCount;
        dto.impressionCount = Number(statRow?.impressionCount) || 0;
        dto.clickCount = Number(statRow?.clickCount) || 0;
        return new response_dto_1.ResponseDto(dto);
    }
    async update(id, requestDto) {
        const entity = await this.companyRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        const shouldResolve = requestDto.address !== undefined ||
            requestDto.latitude !== undefined ||
            requestDto.longitude !== undefined;
        const payload = await this.fillCoordinatesFromAddress({
            ...requestDto,
        }, entity.address, shouldResolve);
        await this.companyRepository.update(id, payload);
        await entity.reload();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async registerFiles(companyId, files) {
        const companyEntity = await this.companyRepository.findOneBy({
            id: companyId,
        });
        if (!companyEntity) {
            throw new common_1.NotFoundException(`해당하는 관리내역을 찾을 수 없습니다. companyId=${companyId}`);
        }
        if (files.length === 0) {
            throw new common_1.BadRequestException('파일을 등록해주세요.');
        }
        const fileEntities = files.map((file) => {
            const imageEntity = new company_image_entity_1.CompanyImage();
            imageEntity.companyId = companyId;
            imageEntity.url = file.location;
            imageEntity.name = file.originalname;
            imageEntity.size = file.size;
            imageEntity.type = file.contentType;
            imageEntity.displayOrder = 0;
            return imageEntity;
        });
        const maxOrderRow = await this.companyImageRepository
            .createQueryBuilder('image')
            .select('COALESCE(MAX(image.displayOrder), -1)', 'maxOrder')
            .where('image.companyId = :companyId', { companyId })
            .getRawOne();
        const startOrder = Number(maxOrderRow?.maxOrder ?? -1) + 1;
        fileEntities.forEach((entity, index) => {
            entity.displayOrder = startOrder + index;
        });
        const savedEntities = await this.companyImageRepository.save(fileEntities);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(common_image_response_dto_1.CommonImageResponseDto, savedEntities, {
            excludeExtraneousValues: true,
        }));
    }
    async removeFile(id) {
        const entity = await this.companyImageRepository.findOne({
            where: { id },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 게시글 이미지를 찾을 수 없습니다. Id=${id}`);
        }
        await this.companyImageRepository.softRemove(entity);
        return new response_dto_1.ResponseDto();
    }
    async updateFileOrders(companyId, imageIds) {
        const entities = await this.companyImageRepository.find({
            where: {
                id: (0, typeorm_2.In)(imageIds),
                companyId,
            },
        });
        if (entities.length !== imageIds.length) {
            throw new common_1.NotFoundException('일부 업체 이미지를 찾을 수 없습니다.');
        }
        const entityMap = new Map(entities.map((entity) => [entity.id, entity]));
        const orderedEntities = imageIds.map((id, index) => {
            const entity = entityMap.get(id);
            entity.displayOrder = index;
            return entity;
        });
        await this.companyImageRepository.save(orderedEntities);
        return new response_dto_1.ResponseDto();
    }
    async remove(id) {
        const entity = await this.companyRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        await entity.softRemove({ reload: true });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    kstDateString(date = new Date()) {
        const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
        return kst.toISOString().slice(0, 10);
    }
    async getStats(companyId, startDate, endDate) {
        const discounts = await this.discountRepository.find({
            where: { companyId },
            select: ['id', 'name'],
        });
        const discountIds = discounts.map((d) => d.id);
        if (discountIds.length === 0) {
            return new response_dto_1.ResponseDto({
                totalImpressionCount: 0,
                totalClickCount: 0,
                byDiscount: [],
                series: [],
            });
        }
        const start = startDate ??
            this.kstDateString(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
        const end = endDate ?? this.kstDateString();
        const rowsRaw = await this.discountStatRepository
            .createQueryBuilder('s')
            .select('s.discountId', 'discountId')
            .addSelect('s.date', 'date')
            .addSelect('s.impressionCount', 'impressionCount')
            .addSelect('s.clickCount', 'clickCount')
            .where('s.discountId IN (:...ids)', { ids: discountIds })
            .andWhere('s.date BETWEEN :start AND :end', { start, end })
            .getRawMany();
        const nameMap = new Map();
        for (const d of discounts)
            nameMap.set(d.id, d.name ?? '');
        const byDiscount = new Map();
        const seriesMap = new Map();
        let totalImpressionCount = 0;
        let totalClickCount = 0;
        for (const r of rowsRaw) {
            const discountId = Number(r.discountId);
            const impression = Number(r.impressionCount) || 0;
            const click = Number(r.clickCount) || 0;
            totalImpressionCount += impression;
            totalClickCount += click;
            if (!byDiscount.has(discountId)) {
                byDiscount.set(discountId, {
                    discountId,
                    discountName: nameMap.get(discountId) ?? '',
                    impressionCount: 0,
                    clickCount: 0,
                });
            }
            const dStat = byDiscount.get(discountId);
            dStat.impressionCount += impression;
            dStat.clickCount += click;
            if (!seriesMap.has(r.date)) {
                seriesMap.set(r.date, {
                    date: r.date,
                    impressionCount: 0,
                    clickCount: 0,
                });
            }
            const s = seriesMap.get(r.date);
            s.impressionCount += impression;
            s.clickCount += click;
        }
        const rows = rowsRaw.map((r) => ({
            date: r.date,
            discountId: Number(r.discountId),
            impressionCount: Number(r.impressionCount) || 0,
            clickCount: Number(r.clickCount) || 0,
        }));
        return new response_dto_1.ResponseDto({
            totalImpressionCount,
            totalClickCount,
            byDiscount: Array.from(byDiscount.values()),
            series: Array.from(seriesMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
            rows,
        });
    }
};
exports.CompanyService = CompanyService;
exports.CompanyService = CompanyService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(2, (0, typeorm_1.InjectRepository)(company_image_entity_1.CompanyImage)),
    __param(3, (0, typeorm_1.InjectRepository)(discount_entity_1.Discount)),
    __param(4, (0, typeorm_1.InjectRepository)(discount_stat_entity_1.DiscountStat)),
    __param(5, (0, typeorm_1.InjectRepository)(coupon_entity_1.Coupon)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        map_service_1.MapService])
], CompanyService);
//# sourceMappingURL=company.service.js.map