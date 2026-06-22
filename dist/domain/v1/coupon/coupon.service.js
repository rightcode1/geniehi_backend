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
const coupon_response_dto_1 = require("./dto/res/coupon-response.dto");
let CouponService = class CouponService {
    constructor(couponRepository, companyRepository) {
        this.couponRepository = couponRepository;
        this.companyRepository = companyRepository;
    }
    statusOf(coupon) {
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
        const company = await this.companyRepository.findOneBy({ id: dto.companyId });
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
    async findAll(query) {
        const { skip, take } = query.getPagingProps();
        const qb = this.couponRepository
            .createQueryBuilder('coupon')
            .leftJoinAndSelect('coupon.company', 'company')
            .skip(skip)
            .take(take)
            .orderBy('coupon.id', 'DESC');
        if (query.companyId) {
            qb.andWhere('coupon.companyId = :companyId', { companyId: query.companyId });
        }
        if (query.search?.trim()) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('coupon.name LIKE :search', { search: `%${query.search}%` })
                    .orWhere('company.name LIKE :search', { search: `%${query.search}%` });
            }));
        }
        if (query.status === 'unused') {
            qb.andWhere('coupon.usedAt IS NULL').andWhere('coupon.endAt >= :now', {
                now: new Date(),
            });
        }
        else if (query.status === 'used') {
            qb.andWhere('coupon.usedAt IS NOT NULL');
        }
        else if (query.status === 'expired') {
            qb.andWhere('coupon.usedAt IS NULL').andWhere('coupon.endAt < :now', {
                now: new Date(),
            });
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
        typeorm_2.Repository])
], CouponService);
//# sourceMappingURL=coupon.service.js.map