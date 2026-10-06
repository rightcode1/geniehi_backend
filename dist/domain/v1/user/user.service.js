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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("./entities/user.entity");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const info_user_response_dto_1 = require("./dto/res/info-user-response.dto");
const cipher_utils_1 = require("../../../shared/utils/cipher.utils");
const role_enum_1 = require("../../../shared/enum/role.enum");
const interest_entity_1 = require("../interest/entities/interest.entity");
let UserService = class UserService {
    constructor(userRepository, interestRepository) {
        this.userRepository = userRepository;
        this.interestRepository = interestRepository;
    }
    buildLabel(list) {
        if (!list || list.length === 0)
            return '';
        if (list.length === 1)
            return list[0];
        return `${list[0]} 등 ${list.length}건`;
    }
    async info(request, queries) {
        const user = request.user;
        const role = user.role;
        if (role !== role_enum_1.RoleEnum.ADMIN && queries.userId) {
            throw new common_1.BadRequestException('관리자만 userId 를 활용한 유저 정보를 조회할 수 있습니다.');
        }
        if (role === role_enum_1.RoleEnum.ADMIN && !queries.userId) {
            throw new common_1.BadRequestException('관리자는 유저 정보를 조회하기 위해 userId 쿼리파라미터가 필수입니다.');
        }
        const userId = role === role_enum_1.RoleEnum.ADMIN ? queries.userId : user.sub;
        const userEntity = await this.userRepository.findOne({
            where: { id: userId },
            relations: { companies: true, organization: true },
        });
        if (!userEntity) {
            throw new common_1.NotFoundException(`해당 유저가 존재하지 않습니다. id=${userId}`);
        }
        const interests = await this.interestRepository.find({
            where: { userId },
            select: { region: true, category: true },
            order: { id: 'DESC' },
        });
        const interestRegions = Array.from(new Set(interests.map((i) => i.region).filter(Boolean)));
        const interestCategories = Array.from(new Set(interests.map((i) => i.category).filter(Boolean)));
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(info_user_response_dto_1.InfoUserResponseDto, {
            ...userEntity,
            tel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(userEntity.tel),
            organizationName: userEntity.organization?.name,
            interestRegions,
            interestRegionsLabel: this.buildLabel(interestRegions),
            interestCategories,
            interestCategoriesLabel: this.buildLabel(interestCategories),
        }, { excludeExtraneousValues: true }));
    }
    async findAll(queries) {
        const queryBuilder = this.userRepository
            .createQueryBuilder('user')
            .where('user.role != :role', { role: role_enum_1.RoleEnum.ADMIN })
            .andWhere(new typeorm_2.Brackets((qb) => {
            qb.where('user.username LIKE :search', {
                search: `%${queries.search ?? ''}%`,
            }).orWhere('user.name LIKE :search', {
                search: `%${queries.search ?? ''}%`,
            });
        }))
            .orderBy('user.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await queryBuilder.getManyAndCount();
        const userIds = entities.map((u) => u.id);
        const usersWithCompanies = await this.userRepository.find({
            where: { id: (0, typeorm_2.In)(userIds) },
            relations: { companies: true },
        });
        const companyMap = new Map(usersWithCompanies.map((u) => [u.id, u.companies ?? []]));
        const interests = await this.interestRepository.find({
            where: { userId: (0, typeorm_2.In)(userIds) },
            select: { userId: true, region: true, category: true },
            order: { id: 'DESC' },
        });
        const agg = new Map();
        for (const it of interests) {
            if (it.userId == null)
                continue;
            const uid = it.userId;
            const cur = agg.get(uid) ?? {
                regions: new Set(),
                categories: new Set(),
            };
            if (it.region)
                cur.regions.add(it.region);
            if (it.category)
                cur.categories.add(it.category);
            agg.set(uid, cur);
        }
        const entitiesWithExtras = await Promise.all(entities.map(async (entity) => {
            const tel = await cipher_utils_1.CipherUtils.decryptWithAES256CTR(entity.tel);
            const a = agg.get(entity.id) ?? {
                regions: new Set(),
                categories: new Set(),
            };
            const interestRegions = Array.from(a.regions);
            const interestCategories = Array.from(a.categories);
            return {
                ...entity,
                tel,
                companies: companyMap.get(entity.id) ?? [],
                interestRegions,
                interestRegionsLabel: this.buildLabel(interestRegions),
                interestCategories,
                interestCategoriesLabel: this.buildLabel(interestCategories),
            };
        }));
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(info_user_response_dto_1.InfoUserResponseDto, entitiesWithExtras, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async adminUpdate(userId, requestDto) {
        const entity = await this.userRepository.findOneBy({ id: userId });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 유저가 존재하지 않습니다. id=${userId}`);
        }
        await entity.adminUpdate(requestDto);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(info_user_response_dto_1.InfoUserResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(interest_entity_1.Interest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], UserService);
//# sourceMappingURL=user.service.js.map