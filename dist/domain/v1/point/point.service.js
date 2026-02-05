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
exports.PointService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const dayjs_1 = __importDefault(require("dayjs"));
const user_entity_1 = require("../user/entities/user.entity");
const point_entity_1 = require("./entities/point.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const point_response_dto_1 = require("./dto/res/point-response.dto");
const cipher_utils_1 = require("../../../shared/utils/cipher.utils");
let PointService = class PointService {
    constructor(userRepository, pointRepository) {
        this.userRepository = userRepository;
        this.pointRepository = pointRepository;
    }
    async getUserOrThrow(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException(`해당 유저를 찾을 수 없습니다. userId=${userId}`);
        }
        return user;
    }
    async create(requestDto) {
        const user = await this.getUserOrThrow(requestDto.userId);
        const entity = await this.pointRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(point_response_dto_1.PointResponseDto, {
            ...entity,
            userName: user.name,
            username: user.username,
            userTel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(user.tel),
        }, {
            excludeExtraneousValues: true,
        }));
    }
    async attachUserExtras(entities) {
        if (!entities.length)
            return [];
        const userIds = Array.from(new Set(entities.map((e) => e.userId)));
        const users = await this.userRepository.find({
            where: { id: (0, typeorm_2.In)(userIds) },
        });
        const userMap = new Map(users.map((u) => [u.id, u]));
        return Promise.all(entities.map(async (entity) => {
            const user = userMap.get(entity.userId);
            const tel = user
                ? await cipher_utils_1.CipherUtils.decryptWithAES256CTR(user.tel)
                : undefined;
            return {
                ...entity,
                userName: user?.name,
                username: user?.username,
                userTel: tel,
            };
        }));
    }
    async findAll(queries) {
        const qb = this.pointRepository
            .createQueryBuilder('point')
            .leftJoin(user_entity_1.User, 'user', 'user.id = point.userId')
            .where(new typeorm_2.Brackets((and) => {
            if (queries.startDate && !queries.endDate) {
                and.where('point.createdAt >= :startDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                });
            }
            else if (!queries.startDate && queries.endDate) {
                and.where('point.createdAt <= :endDate', {
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
            else if (queries.startDate && queries.endDate) {
                and.where('point.createdAt BETWEEN :startDate AND :endDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
        }));
        if (queries.userId) {
            qb.andWhere('point.userId = :userId', { userId: queries.userId });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((or) => {
                or.where('point.title LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('user.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('user.username LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        qb.orderBy('point.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await qb.getManyAndCount();
        const entitiesWithExtras = await this.attachUserExtras(entities);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(point_response_dto_1.PointResponseDto, entitiesWithExtras, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.pointRepository.findOne({
            where: { id },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
        }
        const entityWithExtras = (await this.attachUserExtras([entity]))[0];
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(point_response_dto_1.PointResponseDto, entityWithExtras, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.pointRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
        }
        if (requestDto.userId) {
            await this.getUserOrThrow(requestDto.userId);
        }
        await this.pointRepository.update(id, requestDto);
        await entity.reload();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(point_response_dto_1.PointResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.pointRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 포인트를 찾을 수 없습니다. id=${id}`);
        }
        await entity.softRemove({ reload: true });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(point_response_dto_1.PointResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.PointService = PointService;
exports.PointService = PointService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(point_entity_1.Point)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], PointService);
//# sourceMappingURL=point.service.js.map