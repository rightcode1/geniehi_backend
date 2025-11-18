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
exports.QueryFindAllInterestRequestDto = void 0;
const page_request_dto_1 = require("../../../../../shared/dto/page-request.dto");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class QueryFindAllInterestRequestDto extends page_request_dto_1.PageRequestDto {
}
exports.QueryFindAllInterestRequestDto = QueryFindAllInterestRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '등록 시작일자', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '등록 종료일자', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '토큰', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '카테고리', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지역', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '검색 (업체명, 업체 설명, 주소)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryFindAllInterestRequestDto.prototype, "search", void 0);
//# sourceMappingURL=query-find-all-interest-request.dto.js.map