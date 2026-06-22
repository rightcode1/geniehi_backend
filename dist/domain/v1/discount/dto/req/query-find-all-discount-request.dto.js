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
exports.QueryFindAllDiscountRequestDto = void 0;
const page_request_dto_1 = require("../../../../../shared/dto/page-request.dto");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class QueryFindAllDiscountRequestDto extends page_request_dto_1.PageRequestDto {
}
exports.QueryFindAllDiscountRequestDto = QueryFindAllDiscountRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 고유키', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Transform)((params) => Number(params.value)),
    __metadata("design:type", Number)
], QueryFindAllDiscountRequestDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '등록 시작날짜', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '등록 종료날짜', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '1차 카테고리 (, 구분)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "category1", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '2차 카테고리 (, 구분)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "category2", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '검색어 (업체명, 할인명, 할인 내용)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '지역명 (예: 제주도 전체, 제주특별자치도 제주시)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllDiscountRequestDto.prototype, "region", void 0);
//# sourceMappingURL=query-find-all-discount-request.dto.js.map