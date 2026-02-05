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
exports.TemplateResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const discount_response_dto_1 = require("../../../discount/dto/res/discount-response.dto");
class TemplateResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.TemplateResponseDto = TemplateResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], TemplateResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '우선순위' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], TemplateResponseDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], TemplateResponseDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구분' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], TemplateResponseDto.prototype, "diff", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], TemplateResponseDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], TemplateResponseDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제한거리' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], TemplateResponseDto.prototype, "distance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], TemplateResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: () => [discount_response_dto_1.DiscountResponseDto],
        description: '연결된 할인 리스트',
    }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => discount_response_dto_1.DiscountResponseDto),
    __metadata("design:type", Array)
], TemplateResponseDto.prototype, "discounts", void 0);
//# sourceMappingURL=template-response.dto.js.map