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
exports.NoticeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const notice_entity_1 = require("./entities/notice.entity");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const notice_response_dto_1 = require("./dto/res/notice-response.dto");
let NoticeService = class NoticeService {
    constructor(noticeRepository) {
        this.noticeRepository = noticeRepository;
    }
    async create(requestDto) {
        const entity = await this.noticeRepository.save(requestDto.toEntity());
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notice_response_dto_1.NoticeResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries) {
        const [entities, totalCount] = await this.noticeRepository.findAndCount({
            order: {
                createdAt: 'desc',
            },
            ...queries.getPagingProps(),
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notice_response_dto_1.NoticeResponseDto, entities, {
            excludeExtraneousValues: true,
        }), queries.getMeta(totalCount));
    }
    async findOne(id) {
        const entity = await this.noticeRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notice_response_dto_1.NoticeResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(id, requestDto) {
        const entity = await this.noticeRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
        }
        await entity.update(requestDto);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notice_response_dto_1.NoticeResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(id) {
        const entity = await this.noticeRepository.findOneBy({ id });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 공지사항이 없습니다. id=${id}`);
        }
        await entity.softRemove();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notice_response_dto_1.NoticeResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.NoticeService = NoticeService;
exports.NoticeService = NoticeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notice_entity_1.Notice)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NoticeService);
//# sourceMappingURL=notice.service.js.map