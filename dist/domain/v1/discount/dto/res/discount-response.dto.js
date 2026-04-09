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
exports.DiscountResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const company_response_dto_1 = require("../../../company/dto/res/company-response.dto");
const class_transformer_1 = require("class-transformer");
const common_image_response_dto_1 = require("../../../../../shared/dto/common-image-response.dto");
class DiscountResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.DiscountResponseDto = DiscountResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], DiscountResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 정보' }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => company_response_dto_1.CompanyResponseDto),
    (0, class_transformer_1.Transform)(({ value }) => !value ? null : value),
    __metadata("design:type", company_response_dto_1.CompanyResponseDto)
], DiscountResponseDto.prototype, "company", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '1차 카테고리' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Array)
], DiscountResponseDto.prototype, "category1", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '2차 카테고리' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Array)
], DiscountResponseDto.prototype, "category2", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], DiscountResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 설명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], DiscountResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '정가' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], DiscountResponseDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인가' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], DiscountResponseDto.prototype, "discountPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], DiscountResponseDto.prototype, "url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '최근 광고 시작 시각', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], DiscountResponseDto.prototype, "adStartedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '이미지 리스트', type: [common_image_response_dto_1.CommonImageResponseDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => common_image_response_dto_1.CommonImageResponseDto),
    __metadata("design:type", Array)
], DiscountResponseDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내가 찜했는지', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], DiscountResponseDto.prototype, "isBookmarked", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '총 찜 개수', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], DiscountResponseDto.prototype, "bookmarkCount", void 0);
//# sourceMappingURL=discount-response.dto.js.map