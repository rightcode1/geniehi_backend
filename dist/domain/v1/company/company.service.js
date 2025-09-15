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
let CompanyService = class CompanyService {
    constructor(userRepository, companyRepository, companyImageRepository) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.companyImageRepository = companyImageRepository;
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
            .leftJoinAndSelect('company.images', 'images')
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
            .orderBy('company.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await queryBuilder.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(company_response_dto_1.CompanyResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.companyRepository.findOne({
            where: { id },
            relations: { images: true },
        });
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
            return imageEntity;
        });
        await this.companyImageRepository
            .createQueryBuilder()
            .insert()
            .into(company_image_entity_1.CompanyImage)
            .values(fileEntities)
            .execute();
        return new response_dto_1.ResponseDto();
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
    __param(2, (0, typeorm_1.InjectRepository)(company_image_entity_1.CompanyImage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CompanyService);
//# sourceMappingURL=company.service.js.map