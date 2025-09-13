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
let CompanyService = class CompanyService {
    constructor(userRepository, companyRepository) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
    }
    async create(requestDto) {
        const userEntity = await this.userRepository.findOne({
            where: { id: requestDto.userId },
        });
        if (!userEntity) {
            throw new common_1.NotFoundException(`해당하는 유저를 찾을 수 없습니다. userId=${requestDto.userId}`);
        }
        const entity = await this.companyRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const queryBuilder = this.companyRepository
            .createQueryBuilder('company')
            .where(new typeorm_2.Brackets((qb) => {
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
            .orderBy('id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await queryBuilder.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.companyRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.companyRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        await this.companyRepository.update(id, requestDto);
        await entity.reload();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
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
};
exports.CompanyService = CompanyService;
exports.CompanyService = CompanyService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CompanyService);
//# sourceMappingURL=company.service.js.map