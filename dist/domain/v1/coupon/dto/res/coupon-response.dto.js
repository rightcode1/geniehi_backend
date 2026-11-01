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
exports.CouponResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const company_response_dto_1 = require("../../../company/dto/res/company-response.dto");
class CouponResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.CouponResponseDto = CouponResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CouponResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CouponResponseDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체', required: false }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => company_response_dto_1.CompanyResponseDto),
    __metadata("design:type", company_response_dto_1.CompanyResponseDto)
], CouponResponseDto.prototype, "company", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰 종류' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '반경 km', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "distanceKm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전국 쿠폰 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], CouponResponseDto.prototype, "isNationwide", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], CouponResponseDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], CouponResponseDto.prototype, "endAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '사용일', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "usedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '구매 금액 (관리자 발급이면 null)',
        required: false,
    }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '인앱 상품 id (관리자 발급이면 null)',
        required: false,
    }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '환불일', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "refundedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '상태' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "status", void 0);
//# sourceMappingURL=coupon-response.dto.js.map