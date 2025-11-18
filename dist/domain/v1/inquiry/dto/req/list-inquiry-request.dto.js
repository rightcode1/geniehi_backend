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
exports.ListInquiryRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const list_request_dto_1 = require("../../../../shared/dto/list-request.dto");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class ListInquiryRequestDto extends (0, swagger_1.PartialType)(list_request_dto_1.ListRequestDto) {
}
exports.ListInquiryRequestDto = ListInquiryRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작기간', required: false }),
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ListInquiryRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '종료기간', required: false }),
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ListInquiryRequestDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '검색어로 검색', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ListInquiryRequestDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 고유키로 검색', required: false }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ListInquiryRequestDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '처리여부 로 검색', required: false }),
    (0, class_validator_1.IsBooleanString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ListInquiryRequestDto.prototype, "isSuccess", void 0);
//# sourceMappingURL=list-inquiry-request.dto.js.map