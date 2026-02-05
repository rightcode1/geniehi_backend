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
exports.InquiryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../user/entities/user.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const inquiry_response_dto_1 = require("./dto/res/inquiry-response.dto");
const dayjs_1 = __importDefault(require("dayjs"));
const inquiry_entity_1 = require("./entities/inquiry.entity");
const notification_token_service_1 = require("../notification-token/notification-token.service");
let InquiryService = class InquiryService {
    constructor(userRepository, inquiryRepository, notificationTokenService) {
        this.userRepository = userRepository;
        this.inquiryRepository = inquiryRepository;
        this.notificationTokenService = notificationTokenService;
    }
    async create(requestDto) {
        const entity = await this.inquiryRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(inquiry_response_dto_1.InquiryResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const qb = this.inquiryRepository
            .createQueryBuilder('inquiry')
            .where(new typeorm_2.Brackets((and) => {
            if (queries.startDate && !queries.endDate) {
                and.where('inquiry.createdAt >= :startDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                });
            }
            else if (!queries.startDate && queries.endDate) {
                and.where('inquiry.createdAt <= :endDate', {
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
            else if (queries.startDate && queries.endDate) {
                and.where('inquiry.createdAt BETWEEN :startDate AND :endDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
        }));
        if (queries.token) {
            qb.andWhere('inquiry.token = :token', { token: queries.token });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((or) => {
                or.where('inquiry.category LIKE :search', {
                    search: `%${queries.search}%`,
                }).orWhere('inquiry.region LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        qb.orderBy('inquiry.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await qb.getManyAndCount();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(inquiry_response_dto_1.InquiryResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.inquiryRepository.findOne({
            where: { id },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(inquiry_response_dto_1.InquiryResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.inquiryRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 관심을 찾을 수 없습니다. id=${id}`);
        }
        const wasReplied = !!entity.replyContent;
        await this.inquiryRepository.update(id, requestDto);
        await entity.reload();
        const isRepliedNow = !!entity.replyContent;
        if (!wasReplied && isRepliedNow && entity.token) {
            const message = '1:1 문의 답변이 작성되었습니다.';
            const body = entity.replyTitle || entity.title || '문의 답변을 확인해주세요.';
            await this.notificationTokenService.sendServicePush({
                token: entity.token,
                title: message,
                message: body,
                data: {
                    clickAction: 'inquiryDetail',
                    inquiryId: String(entity.id),
                    type: 'inquiry',
                },
            });
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(inquiry_response_dto_1.InquiryResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.inquiryRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 회사를 찾을 수 없습니다. id=${id}`);
        }
        await entity.softRemove({ reload: true });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(inquiry_response_dto_1.InquiryResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.InquiryService = InquiryService;
exports.InquiryService = InquiryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(inquiry_entity_1.Inquiry)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        notification_token_service_1.NotificationTokenService])
], InquiryService);
//# sourceMappingURL=inquiry.service.js.map