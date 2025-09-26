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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTemplateRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const template_entity_1 = require("../../entities/template.entity");
class CreateTemplateRequestDto {
    constructor() {
        this.priority = 0;
        this.active = true;
    }
    toEntity() {
        const entity = new template_entity_1.Template();
        entity.priority = this.priority ?? 0;
        entity.title = this.title;
        entity.diff = this.diff;
        entity.latitude = this.latitude;
        entity.longitude = this.longitude;
        entity.distance = this.distance;
        entity.active = this.active ?? true;
        return entity;
    }
}
exports.CreateTemplateRequestDto = CreateTemplateRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '우선순위', example: 0 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateTemplateRequestDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateTemplateRequestDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구분', example: 'TODAY' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateTemplateRequestDto.prototype, "diff", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도', example: 37.5665 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTemplateRequestDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도', example: 126.978 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTemplateRequestDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제한거리(m)', example: 400 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateTemplateRequestDto.prototype, "distance", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: '활성 여부',
        example: true,
        default: true,
    }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateTemplateRequestDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [Number],
        description: '템플릿에 연결할 할인 ID 배열',
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsInt)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateTemplateRequestDto.prototype, "discountIds", void 0);
//# sourceMappingURL=create-template-request.dto.js.map