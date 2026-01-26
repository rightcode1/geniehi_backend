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
exports.CompanyStatResponseDto = exports.CompanyStatRowDto = exports.CompanyStatSeriesDto = exports.CompanyStatDiscountDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class CompanyStatDiscountDto {
}
exports.CompanyStatDiscountDto = CompanyStatDiscountDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 ID' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatDiscountDto.prototype, "discountId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyStatDiscountDto.prototype, "discountName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatDiscountDto.prototype, "impressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '클릭수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatDiscountDto.prototype, "clickCount", void 0);
class CompanyStatSeriesDto {
}
exports.CompanyStatSeriesDto = CompanyStatSeriesDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '날짜(YYYY-MM-DD)' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyStatSeriesDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatSeriesDto.prototype, "impressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '클릭수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatSeriesDto.prototype, "clickCount", void 0);
class CompanyStatRowDto {
}
exports.CompanyStatRowDto = CompanyStatRowDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '날짜(YYYY-MM-DD)' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyStatRowDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 ID' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatRowDto.prototype, "discountId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatRowDto.prototype, "impressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '클릭수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatRowDto.prototype, "clickCount", void 0);
class CompanyStatResponseDto {
}
exports.CompanyStatResponseDto = CompanyStatResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출수 합계' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatResponseDto.prototype, "totalImpressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '클릭수 합계' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyStatResponseDto.prototype, "totalClickCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인별 통계', type: [CompanyStatDiscountDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => CompanyStatDiscountDto),
    __metadata("design:type", Array)
], CompanyStatResponseDto.prototype, "byDiscount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '일별 통계', type: [CompanyStatSeriesDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => CompanyStatSeriesDto),
    __metadata("design:type", Array)
], CompanyStatResponseDto.prototype, "series", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '일별-할인 통계 행', type: [CompanyStatRowDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => CompanyStatRowDto),
    __metadata("design:type", Array)
], CompanyStatResponseDto.prototype, "rows", void 0);
//# sourceMappingURL=company-stat-response.dto.js.map