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
let OrganizationService = class OrganizationService {
    constructor(dataSource, organizationRepository, userRepository, adSendHistoryRepository) {
        this.dataSource = dataSource;
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.adSendHistoryRepository = adSendHistoryRepository;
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
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrganizationService);
//# sourceMappingURL=organization.service.js.map