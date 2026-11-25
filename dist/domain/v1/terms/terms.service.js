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
    async getPageHtml() {
        const list = await this.termsRepository.find({
            order: { id: 'DESC' },
            take: 1,
        });
        const content = list[0]?.content?.trim() || '등록된 이용약관이 없습니다.';
        return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>직할시 이용약관</title>
<style>
  body { margin: 0; background: #fff; color: #222;
    font-family: -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
  h1 { font-size: 22px; margin: 0 0 24px; }
  .content { font-size: 15px; line-height: 1.75; white-space: pre-wrap; word-break: keep-all; overflow-wrap: anywhere; }
</style>
</head>
<body>
<main>
  <h1>직할시 이용약관</h1>
  <div class="content">${escapeHtml(content)}</div>
</main>
</body>
</html>`;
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
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
//# sourceMappingURL=terms.service.js.map