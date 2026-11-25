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
exports.CouponService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const response_dto_1 = require("../../../shared/dto/response.dto");
const company_entity_1 = require("../company/entities/company.entity");
const coupon_entity_1 = require("./entities/coupon.entity");
const create_coupon_request_dto_1 = require("./dto/req/create-coupon-request.dto");
const purchase_coupon_request_dto_1 = require("./dto/req/purchase-coupon-request.dto");
const subscription_platform_enum_1 = require("../subscription/enum/subscription-platform.enum");
const apple_store_client_1 = require("../subscription/store/apple-store.client");
const google_play_client_1 = require("../subscription/store/google-play.client");
const coupon_response_dto_1 = require("./dto/res/coupon-response.dto");
let CouponService = class CouponService {
    constructor(couponRepository, companyRepository, appleStoreClient, googlePlayClient) {
        this.couponRepository = couponRepository;
        this.companyRepository = companyRepository;
        this.appleStoreClient = appleStoreClient;
        this.googlePlayClient = googlePlayClient;
    }
    statusOf(coupon) {
        if (coupon.refundedAt)
            return '환불';
        if (coupon.usedAt)
            return '사용완료';
        if (new Date(coupon.endAt).getTime() < Date.now())
            return '기간 만료';
        return '사용전';
    }
    toResponse(entity) {
        return {
            ...entity,
            status: this.statusOf(entity),
        };
    }
    async create(dto) {
        if (dto.endAt < dto.startAt) {
            throw new common_1.BadRequestException('마감일은 시작일 이후여야 합니다.');
        }
        const company = await this.companyRepository.findOneBy({
            id: dto.companyId,
        });
        if (!company) {
            throw new common_1.NotFoundException(`업체를 찾을 수 없습니다. companyId=${dto.companyId}`);
        }
        const saved = await this.couponRepository.save(dto.toEntity());
        const entity = await this.couponRepository.findOne({
            where: { id: saved.id },
            relations: { company: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(entity), {
            excludeExtraneousValues: true,
        }));
    }
    async createBulk(dto) {
        if (dto.endAt < dto.startAt) {
            throw new common_1.BadRequestException('마감일은 시작일 이후여야 합니다.');
        }
        const companyIds = [...new Set(dto.companyIds.map(Number))];
        const companies = await this.companyRepository.find({
            select: { id: true },
            where: { id: (0, typeorm_2.In)(companyIds) },
        });
        const found = new Set(companies.map((c) => c.id));
        const missing = companyIds.filter((id) => !found.has(id));
        if (missing.length > 0) {
            throw new common_1.NotFoundException(`업체를 찾을 수 없습니다. companyId=${missing.join(',')}`);
        }
        const entities = companyIds.map((companyId) => Object.assign(new create_coupon_request_dto_1.CreateCouponRequestDto(), {
            companyId,
            name: dto.name,
            type: dto.type,
            startAt: dto.startAt,
            endAt: dto.endAt,
        }).toEntity());
        await this.couponRepository.manager.transaction(async (manager) => {
            await manager.getRepository(coupon_entity_1.Coupon).save(entities, { chunk: 200 });
        });
        return new response_dto_1.ResponseDto({ count: entities.length });
    }
    async purchase(userId, dto) {
        const verified = dto.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.IOS
            ? await this.appleStoreClient.getProductPurchase(dto.transactionId)
            : await this.googlePlayClient.getProductPurchase(dto.productId, dto.purchaseToken);
        if (!(0, purchase_coupon_request_dto_1.isCouponProductId)(verified.productId)) {
            throw new common_1.BadRequestException('쿠폰 상품이 아닙니다.');
        }
        const existing = await this.couponRepository.findOne({
            where: { purchaseId: verified.transactionKey },
            relations: { company: true },
        });
        if (existing) {
            if (existing.userId !== userId) {
                throw new common_1.BadRequestException('이미 처리된 결제입니다.');
            }
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(existing), {
                excludeExtraneousValues: true,
            }));
        }
        const company = dto.companyId
            ? await this.companyRepository.findOneBy({ id: dto.companyId, userId })
            : await this.companyRepository.findOne({
                where: { userId },
                order: { id: 'ASC' },
            });
        if (!company) {
            throw new common_1.BadRequestException('쿠폰을 받을 내 업체가 없습니다. 업체를 먼저 등록해주세요.');
        }
        const product = purchase_coupon_request_dto_1.COUPON_PRODUCTS[verified.productId];
        const startAt = new Date();
        const endAt = new Date(startAt);
        endAt.setMonth(endAt.getMonth() + purchase_coupon_request_dto_1.PURCHASED_COUPON_VALID_MONTHS);
        const saved = await this.couponRepository.save(this.couponRepository.create({
            companyId: company.id,
            name: `${product.distanceKm}km 반경 쿠폰`,
            type: `${product.distanceKm}km`,
            distanceKm: product.distanceKm,
            isNationwide: false,
            startAt,
            endAt,
            userId,
            price: product.price,
            productId: verified.productId,
            purchaseId: verified.transactionKey,
            platform: dto.platform,
            environment: verified.environment,
        }));
        saved.company = company;
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(saved), {
            excludeExtraneousValues: true,
        }));
    }
    async findMine(userId, query) {
        const companies = await this.companyRepository.find({
            where: { userId },
            select: { id: true },
        });
        if (companies.length === 0) {
            return new response_dto_1.ResponseDto([], query.getMeta(0));
        }
        const companyIds = companies.map((c) => c.id);
        if (query.companyId && !companyIds.includes(Number(query.companyId))) {
            throw new common_1.BadRequestException('내 업체가 아닙니다.');
        }
        return this.findAll(query, query.companyId ? undefined : companyIds);
    }
    async findAll(query, companyIds) {
        const { skip, take } = query.getPagingProps();
        const qb = this.couponRepository
            .createQueryBuilder('coupon')
            .leftJoinAndSelect('coupon.company', 'company')
            .skip(skip)
            .take(take)
            .orderBy('coupon.id', 'DESC');
        if (query.companyId) {
            qb.andWhere('coupon.companyId = :companyId', {
                companyId: query.companyId,
            });
        }
        else if (companyIds) {
            qb.andWhere('coupon.companyId IN (:...companyIds)', { companyIds });
        }
        if (query.search?.trim()) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('coupon.name LIKE :search', { search: `%${query.search}%` })
                    .orWhere('company.name LIKE :search', {
                    search: `%${query.search}%`,
                });
            }));
        }
        if (query.status === 'unused') {
            qb.andWhere('coupon.usedAt IS NULL')
                .andWhere('coupon.refundedAt IS NULL')
                .andWhere('coupon.endAt >= :now', { now: new Date() });
        }
        else if (query.status === 'used') {
            qb.andWhere('coupon.usedAt IS NOT NULL');
        }
        else if (query.status === 'expired') {
            qb.andWhere('coupon.usedAt IS NULL')
                .andWhere('coupon.refundedAt IS NULL')
                .andWhere('coupon.endAt < :now', { now: new Date() });
        }
        else if (query.status === 'refunded') {
            qb.andWhere('coupon.refundedAt IS NOT NULL');
        }
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, entities.map((entity) => this.toResponse(entity)), { excludeExtraneousValues: true }), query.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.couponRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        if (!entity)
            throw new common_1.NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(entity), {
            excludeExtraneousValues: true,
        }));
    }
    async use(id, companyId) {
        const entity = await this.couponRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        if (!entity)
            throw new common_1.NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
        if (companyId && entity.companyId !== companyId) {
            throw new common_1.BadRequestException('해당 업체의 쿠폰이 아닙니다.');
        }
        if (entity.refundedAt) {
            throw new common_1.BadRequestException('환불된 쿠폰입니다.');
        }
        if (entity.usedAt)
            throw new common_1.BadRequestException('이미 사용된 쿠폰입니다.');
        if (new Date(entity.endAt).getTime() < Date.now()) {
            throw new common_1.BadRequestException('기간이 만료된 쿠폰입니다.');
        }
        entity.usedAt = new Date();
        const saved = await this.couponRepository.save(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(saved), {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.couponRepository.findOneBy({ id });
        if (!entity)
            throw new common_1.NotFoundException(`쿠폰을 찾을 수 없습니다. id=${id}`);
        await this.couponRepository.softRemove(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(coupon_response_dto_1.CouponResponseDto, this.toResponse(entity), {
            excludeExtraneousValues: true,
        }));
    }
};
exports.CouponService = CouponService;
exports.CouponService = CouponService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(coupon_entity_1.Coupon)),
    __param(1, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        apple_store_client_1.AppleStoreClient,
        google_play_client_1.GooglePlayClient])
], CouponService);
//# sourceMappingURL=coupon.service.js.map