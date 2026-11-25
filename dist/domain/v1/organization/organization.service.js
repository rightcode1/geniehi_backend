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
exports.OrganizationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const user_entity_1 = require("../user/entities/user.entity");
const ad_send_history_entity_1 = require("../notification-token/entities/ad-send-history.entity");
const organization_entity_1 = require("./entities/organization.entity");
const organization_coupon_entity_1 = require("./entities/organization-coupon.entity");
const organization_coupon_use_entity_1 = require("./entities/organization-coupon-use.entity");
let OrganizationService = class OrganizationService {
    constructor(dataSource, organizationRepository, userRepository, adSendHistoryRepository, organizationCouponRepository, organizationCouponUseRepository) {
        this.dataSource = dataSource;
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.adSendHistoryRepository = adSendHistoryRepository;
        this.organizationCouponRepository = organizationCouponRepository;
        this.organizationCouponUseRepository = organizationCouponUseRepository;
    }
    async create(requestDto) {
        await this.ensureCodeAvailable(requestDto.code);
        const saved = await this.organizationRepository.save(Object.assign(new organization_entity_1.Organization(), requestDto));
        return new response_dto_1.ResponseDto(this.toResponse(saved, 0));
    }
    async findAll(queries) {
        const queryBuilder = this.organizationRepository
            .createQueryBuilder('organization')
            .orderBy('organization.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        if (queries.search) {
            queryBuilder.where('(organization.name LIKE :search OR organization.code LIKE :search)', { search: `%${queries.search}%` });
        }
        const [organizations, totalCount] = await queryBuilder.getManyAndCount();
        const usedCounts = await this.countUsers(organizations.map((o) => o.id));
        return new response_dto_1.ResponseDto(organizations.map((o) => this.toResponse(o, usedCounts.get(o.id) ?? 0)), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const organization = await this.getOrganization(id);
        const usedCounts = await this.countUsers([id]);
        return new response_dto_1.ResponseDto(this.toResponse(organization, usedCounts.get(id) ?? 0));
    }
    async update(id, requestDto) {
        const organization = await this.getOrganization(id);
        if (requestDto.code && requestDto.code !== organization.code) {
            await this.ensureCodeAvailable(requestDto.code);
        }
        const usedCount = (await this.countUsers([id])).get(id) ?? 0;
        if (requestDto.contractCount !== undefined &&
            requestDto.contractCount < usedCount) {
            throw new common_1.BadRequestException(`계약 수는 현재 사용 수(${usedCount}) 보다 작을 수 없습니다.`);
        }
        const saved = await this.organizationRepository.save(Object.assign(organization, requestDto));
        return new response_dto_1.ResponseDto(this.toResponse(saved, usedCount));
    }
    async findMembers(id) {
        await this.getOrganization(id);
        const users = await this.userRepository.find({
            where: { organizationId: id },
            relations: { companies: true },
            order: { organizationJoinedAt: 'DESC', id: 'DESC' },
        });
        const data = users.map((u) => ({
            userId: u.id,
            username: u.username,
            name: u.name,
            tel: u.tel,
            organizationJoinedAt: u.organizationJoinedAt,
            companies: (u.companies ?? [])
                .filter((c) => !c.deletedAt)
                .map((c) => ({ id: c.id, name: c.name })),
        }));
        return new response_dto_1.ResponseDto(data);
    }
    async findAdHistories(id, queries) {
        await this.getOrganization(id);
        const [histories, totalCount] = await this.adSendHistoryRepository
            .createQueryBuilder('history')
            .leftJoinAndSelect('history.user', 'user')
            .leftJoinAndSelect('history.company', 'company')
            .where('history.organizationId = :id', { id })
            .orderBy('history.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .getManyAndCount();
        const data = histories.map((h) => ({
            id: h.id,
            userId: h.userId,
            userName: h.user?.name,
            username: h.user?.username,
            companyName: h.company?.name,
            discountName: h.discountName,
            adType: h.adType,
            targetLabel: h.targetLabel,
            targetCount: h.targetCount,
            successCount: h.successCount,
            createdAt: h.createdAt,
        }));
        return new response_dto_1.ResponseDto(data, queries.getMeta(totalCount));
    }
    async createCoupon(id, requestDto) {
        await this.getOrganization(id);
        const entity = requestDto.toEntity(id);
        if (entity.endAt < entity.startAt) {
            throw new common_1.BadRequestException('마감일은 시작일 이후여야 합니다.');
        }
        const saved = await this.organizationCouponRepository.save(entity);
        return new response_dto_1.ResponseDto(this.toCouponResponse(saved, { usedCount: 0, usedUserCount: 0 }));
    }
    async findCoupons(id, queries) {
        await this.getOrganization(id);
        const [coupons, totalCount] = await this.organizationCouponRepository.findAndCount({
            where: { organizationId: id },
            order: { id: 'DESC' },
            ...queries.getPagingProps(),
        });
        const usedCounts = await this.countCouponUses(coupons.map((c) => c.id));
        return new response_dto_1.ResponseDto(coupons.map((c) => this.toCouponResponse(c, {
            usedCount: usedCounts.get(c.id)?.count ?? 0,
            usedUserCount: usedCounts.get(c.id)?.userCount ?? 0,
        })), queries.getMeta(totalCount));
    }
    async findCouponUses(id, couponId, queries) {
        const exists = await this.organizationCouponRepository.exists({
            where: { id: couponId, organizationId: id },
            withDeleted: true,
        });
        if (!exists) {
            throw new common_1.NotFoundException(`단체 쿠폰을 찾을 수 없습니다. id=${couponId}`);
        }
        const [uses, totalCount] = await this.organizationCouponUseRepository
            .createQueryBuilder('couponUse')
            .leftJoinAndSelect('couponUse.user', 'user')
            .leftJoinAndSelect('couponUse.adSendHistory', 'history')
            .leftJoinAndSelect('history.company', 'company')
            .where('couponUse.organizationCouponId = :couponId', { couponId })
            .orderBy('couponUse.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .getManyAndCount();
        const data = uses.map((u) => ({
            id: u.id,
            userId: u.userId,
            userName: u.user?.name,
            username: u.user?.username,
            companyName: u.adSendHistory?.company?.name,
            discountName: u.adSendHistory?.discountName,
            targetLabel: u.adSendHistory?.targetLabel,
            targetCount: u.adSendHistory?.targetCount,
            successCount: u.adSendHistory?.successCount,
            usedAt: u.createdAt,
        }));
        return new response_dto_1.ResponseDto(data, queries.getMeta(totalCount));
    }
    async removeCoupon(id, couponId) {
        const coupon = await this.organizationCouponRepository.findOneBy({
            id: couponId,
            organizationId: id,
        });
        if (!coupon) {
            throw new common_1.NotFoundException(`단체 쿠폰을 찾을 수 없습니다. id=${couponId}`);
        }
        await this.organizationCouponRepository.softRemove(coupon);
        return new response_dto_1.ResponseDto(this.toCouponResponse(coupon));
    }
    async findMyCoupons(user) {
        const userEntity = await this.userRepository.findOneBy({ id: user.sub });
        if (!userEntity?.organizationId)
            return new response_dto_1.ResponseDto([]);
        const now = new Date();
        const coupons = await this.organizationCouponRepository.find({
            where: {
                organizationId: userEntity.organizationId,
                startAt: (0, typeorm_2.LessThanOrEqual)(now),
                endAt: (0, typeorm_2.MoreThanOrEqual)(now),
            },
            relations: { organization: true },
            order: { endAt: 'ASC' },
        });
        const usedCounts = await this.countCouponUses(coupons.map((c) => c.id), user.sub);
        return new response_dto_1.ResponseDto(coupons
            .map((c) => ({
            coupon: c,
            remainingCount: c.perUserLimit - (usedCounts.get(c.id)?.count ?? 0),
        }))
            .filter(({ remainingCount }) => remainingCount > 0)
            .map(({ coupon, remainingCount }) => this.toCouponResponse(coupon, { status: '사용전', remainingCount })));
    }
    async validateCouponForAd(userId, couponId, request) {
        const [user, coupon] = await Promise.all([
            this.userRepository.findOneBy({ id: userId }),
            this.organizationCouponRepository.findOneBy({ id: couponId }),
        ]);
        if (!coupon) {
            throw new common_1.NotFoundException(`단체 쿠폰을 찾을 수 없습니다. organizationCouponId=${couponId}`);
        }
        if (!user?.organizationId ||
            user.organizationId !== coupon.organizationId) {
            throw new common_1.BadRequestException('소속 단체의 쿠폰이 아닙니다.');
        }
        if (new Date(coupon.startAt).getTime() > Date.now()) {
            throw new common_1.BadRequestException('아직 사용할 수 없는 쿠폰입니다.');
        }
        if (new Date(coupon.endAt).getTime() < Date.now()) {
            throw new common_1.BadRequestException('기간이 만료된 쿠폰입니다.');
        }
        if (coupon.isNationwide !== request.isNationwide ||
            (!coupon.isNationwide && coupon.distanceKm !== request.distanceKm)) {
            throw new common_1.BadRequestException('쿠폰 종류와 광고 반경이 일치하지 않습니다.');
        }
        const usedCount = await this.organizationCouponUseRepository.count({
            where: { organizationCouponId: couponId, userId },
        });
        if (usedCount >= coupon.perUserLimit) {
            throw new common_1.BadRequestException('사용 가능한 횟수를 모두 사용한 쿠폰입니다.');
        }
        return coupon;
    }
    async markCouponUsed(couponId, userId) {
        return this.dataSource.transaction(async (manager) => {
            const coupon = await manager
                .getRepository(organization_coupon_entity_1.OrganizationCoupon)
                .createQueryBuilder('coupon')
                .setLock('pessimistic_write')
                .where('coupon.id = :couponId', { couponId })
                .getOne();
            if (!coupon) {
                throw new common_1.NotFoundException(`단체 쿠폰을 찾을 수 없습니다. organizationCouponId=${couponId}`);
            }
            const usedCount = await manager.count(organization_coupon_use_entity_1.OrganizationCouponUse, {
                where: { organizationCouponId: couponId, userId },
            });
            if (usedCount >= coupon.perUserLimit) {
                throw new common_1.BadRequestException('사용 가능한 횟수를 모두 사용한 쿠폰입니다.');
            }
            return manager.save(manager.create(organization_coupon_use_entity_1.OrganizationCouponUse, {
                organizationCouponId: couponId,
                userId,
            }));
        });
    }
    async linkCouponUseHistory(useId, adSendHistoryId) {
        await this.organizationCouponUseRepository.update(useId, {
            adSendHistoryId,
        });
    }
    async cancelCouponUse(use) {
        await this.organizationCouponUseRepository.delete(use.id);
    }
    async verifyCode(code) {
        const organization = await this.organizationRepository.findOneBy({ code });
        if (!organization) {
            throw new common_1.NotFoundException('존재하지 않는 단체 코드입니다.');
        }
        const usedCount = (await this.countUsers([organization.id])).get(organization.id);
        if ((usedCount ?? 0) >= organization.contractCount) {
            throw new common_1.ConflictException('사용 가능한 인원을 초과한 단체 코드입니다. 단체에 문의해주세요.');
        }
        const data = {
            id: organization.id,
            name: organization.name,
        };
        return new response_dto_1.ResponseDto(data);
    }
    async join(user, code) {
        const organization = await this.dataSource.transaction(async (manager) => {
            const userEntity = await manager.findOneBy(user_entity_1.User, { id: user.sub });
            if (!userEntity) {
                throw new common_1.NotFoundException('유저를 찾을 수 없습니다.');
            }
            return this.assignOrganization(manager, userEntity, code);
        });
        const data = {
            id: organization.id,
            name: organization.name,
        };
        return new response_dto_1.ResponseDto(data);
    }
    async assignOrganization(manager, userEntity, code) {
        const organization = await manager
            .getRepository(organization_entity_1.Organization)
            .createQueryBuilder('organization')
            .setLock('pessimistic_write')
            .where('organization.code = :code', { code: code.trim() })
            .getOne();
        if (!organization) {
            throw new common_1.NotFoundException('존재하지 않는 단체 코드입니다.');
        }
        if (userEntity.organizationId === organization.id) {
            return organization;
        }
        const usedCount = await manager.count(user_entity_1.User, {
            where: { organizationId: organization.id },
        });
        if (usedCount >= organization.contractCount) {
            throw new common_1.ConflictException('사용 가능한 인원을 초과한 단체 코드입니다. 단체에 문의해주세요.');
        }
        await manager.update(user_entity_1.User, userEntity.id, {
            organizationId: organization.id,
            organizationJoinedAt: new Date(),
        });
        userEntity.organizationId = organization.id;
        return organization;
    }
    async getOrganization(id) {
        const organization = await this.organizationRepository.findOneBy({ id });
        if (!organization) {
            throw new common_1.NotFoundException(`단체를 찾을 수 없습니다. id=${id}`);
        }
        return organization;
    }
    async ensureCodeAvailable(code) {
        const exists = await this.organizationRepository.exists({
            where: { code },
            withDeleted: true,
        });
        if (exists) {
            throw new common_1.ConflictException('이미 사용 중인 단체 코드입니다.');
        }
    }
    async countUsers(organizationIds) {
        if (organizationIds.length === 0)
            return new Map();
        const rows = await this.userRepository
            .createQueryBuilder('user')
            .select('user.organizationId', 'organizationId')
            .addSelect('COUNT(*)', 'count')
            .where({ organizationId: (0, typeorm_2.In)(organizationIds) })
            .groupBy('user.organizationId')
            .getRawMany();
        return new Map(rows.map((r) => [Number(r.organizationId), Number(r.count)]));
    }
    async countCouponUses(couponIds, userId) {
        const result = new Map();
        if (couponIds.length === 0)
            return result;
        const queryBuilder = this.organizationCouponUseRepository
            .createQueryBuilder('couponUse')
            .select('couponUse.organizationCouponId', 'couponId')
            .addSelect('COUNT(*)', 'count')
            .addSelect('COUNT(DISTINCT couponUse.userId)', 'userCount')
            .where({ organizationCouponId: (0, typeorm_2.In)(couponIds) })
            .groupBy('couponUse.organizationCouponId');
        if (userId) {
            queryBuilder.andWhere('couponUse.userId = :userId', { userId });
        }
        const rows = await queryBuilder.getRawMany();
        for (const r of rows) {
            result.set(Number(r.couponId), {
                count: Number(r.count),
                userCount: Number(r.userCount),
            });
        }
        return result;
    }
    couponStatusOf(coupon) {
        const now = Date.now();
        if (new Date(coupon.endAt).getTime() < now)
            return '기간 만료';
        if (new Date(coupon.startAt).getTime() > now)
            return '시작 전';
        return '진행 중';
    }
    toCouponResponse(coupon, extra = {}) {
        return {
            id: coupon.id,
            organizationId: coupon.organizationId,
            organizationName: coupon.organization?.name,
            name: coupon.name,
            type: coupon.type,
            distanceKm: coupon.distanceKm,
            isNationwide: coupon.isNationwide,
            startAt: coupon.startAt,
            endAt: coupon.endAt,
            perUserLimit: coupon.perUserLimit,
            status: extra.status ?? this.couponStatusOf(coupon),
            usedCount: extra.usedCount,
            usedUserCount: extra.usedUserCount,
            remainingCount: extra.remainingCount,
            createdAt: coupon.createdAt,
        };
    }
    toResponse(organization, usedCount) {
        return {
            id: organization.id,
            name: organization.name,
            code: organization.code,
            contractCount: organization.contractCount,
            usedCount,
            createdAt: organization.createdAt,
        };
    }
};
exports.OrganizationService = OrganizationService;
exports.OrganizationService = OrganizationService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(ad_send_history_entity_1.AdSendHistory)),
    __param(4, (0, typeorm_1.InjectRepository)(organization_coupon_entity_1.OrganizationCoupon)),
    __param(5, (0, typeorm_1.InjectRepository)(organization_coupon_use_entity_1.OrganizationCouponUse)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrganizationService);
//# sourceMappingURL=organization.service.js.map