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
exports.InterestService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const interest_entity_1 = require("./entities/interest.entity");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const interest_response_dto_1 = require("./dto/res/interest-response.dto");
const dayjs_1 = __importDefault(require("dayjs"));
let InterestService = class InterestService {
    constructor(interestRepository) {
        this.interestRepository = interestRepository;
    }
    async create(userId, requestDto) {
        if (!requestDto.token) {
            throw new common_1.BadRequestException('token은 필수입니다.');
        }
        if (requestDto.isChoice === true) {
            await this.interestRepository
                .createQueryBuilder()
                .update(interest_entity_1.Interest)
                .set({ isChoice: false })
                .where('token = :token', { token: requestDto.token })
                .execute();
        }
        const entity = await this.interestRepository.save(requestDto.toEntity(userId));
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async updateChoiceByToken(id, token, requestDto) {
        if (!token) {
            throw new common_1.BadRequestException('token은 필수입니다.');
        }
        const entity = await this.interestRepository.findOne({
            where: { id, token },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        }
        if (requestDto.isChoice === true) {
            await this.interestRepository
                .createQueryBuilder()
                .update(interest_entity_1.Interest)
                .set({ isChoice: false })
                .where('token = :token', { token })
                .execute();
        }
        await this.interestRepository.update(id, {
            isChoice: requestDto.isChoice,
        });
        await entity.reload();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const qb = this.interestRepository.createQueryBuilder('interest').where(new typeorm_2.Brackets((and) => {
            if (queries.startDate && !queries.endDate) {
                and.where('interest.createdAt >= :startDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                });
            }
            else if (!queries.startDate && queries.endDate) {
                and.where('interest.createdAt <= :endDate', {
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
            else if (queries.startDate && queries.endDate) {
                and.where('interest.createdAt BETWEEN :startDate AND :endDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
        }));
        if (queries.token)
            qb.andWhere('interest.token = :token', { token: queries.token });
        if (queries.category)
            qb.andWhere('interest.category = :category', {
                category: queries.category,
            });
        if (queries.region)
            qb.andWhere('interest.region = :region', { region: queries.region });
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((or) => {
                or.where('interest.category LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('interest.region LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('interest.token LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        qb.orderBy('interest.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.interestRepository.findOne({ where: { id } });
        if (!entity)
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.interestRepository.findOneBy({ id });
        if (!entity)
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        await this.interestRepository.update(id, requestDto);
        await entity.reload();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async removeByToken(id, token) {
        if (!token) {
            throw new common_1.BadRequestException('token은 필수입니다.');
        }
        const entity = await this.interestRepository.findOne({
            where: { id, token },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        }
        if (entity.isChoice) {
            throw new common_1.BadRequestException('대표 관심은 삭제할 수 없습니다. 다른 지역을 선택해주세요.');
        }
        await entity.softRemove({ reload: true });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.interestRepository.findOneBy({ id });
        if (!entity)
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        await entity.softRemove({ reload: true });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(interest_response_dto_1.InterestResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.InterestService = InterestService;
exports.InterestService = InterestService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(interest_entity_1.Interest)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InterestService);
//# sourceMappingURL=interest.service.js.map