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
exports.TermsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const terms_entity_1 = require("./entities/terms.entity");
const terms_response_dto_1 = require("./dto/res/terms-response.dto");
const response_dto_1 = require("../../../shared/dto/response.dto");
let TermsService = class TermsService {
    constructor(termsRepository) {
        this.termsRepository = termsRepository;
    }
    async get() {
        const list = await this.termsRepository.find({
            order: { id: 'DESC' },
            take: 1,
        });
        const entity = list[0];
        if (!entity) {
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(terms_response_dto_1.TermsResponseDto, { id: 0, content: '' }, {
                excludeExtraneousValues: true,
            }));
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(terms_response_dto_1.TermsResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async update(dto) {
        const list = await this.termsRepository.find({
            order: { id: 'DESC' },
            take: 1,
        });
        let entity = list[0];
        if (!entity) {
            entity = this.termsRepository.create({ content: dto.content });
            const saved = await this.termsRepository.save(entity);
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(terms_response_dto_1.TermsResponseDto, saved, {
                excludeExtraneousValues: true,
            }));
        }
        entity.content = dto.content;
        await this.termsRepository.save(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(terms_response_dto_1.TermsResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.TermsService = TermsService;
exports.TermsService = TermsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(terms_entity_1.Terms)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TermsService);
//# sourceMappingURL=terms.service.js.map