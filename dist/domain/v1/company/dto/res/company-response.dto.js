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
exports.CompanyResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const common_image_response_dto_1 = require("../../../../../shared/dto/common-image-response.dto");
class CompanyResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.CompanyResponseDto = CompanyResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '카테고리' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 설명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 주소' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 상세 주소' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "addressDetail", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '대표자명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "ownerName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전화번호' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], CompanyResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '버튼 타입(RESERVE/INFO)', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "actionButtonType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '버튼 URL', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], CompanyResponseDto.prototype, "actionButtonUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 수', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "discountCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰 수', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "couponCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출 수', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "impressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '클릭 수', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], CompanyResponseDto.prototype, "clickCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '이미지 리스트', type: [common_image_response_dto_1.CommonImageResponseDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => common_image_response_dto_1.CommonImageResponseDto),
    __metadata("design:type", Array)
], CompanyResponseDto.prototype, "images", void 0);
//# sourceMappingURL=company-response.dto.js.map