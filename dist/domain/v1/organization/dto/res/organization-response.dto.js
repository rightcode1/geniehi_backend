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
exports.OrganizationAdHistoryResponseDto = exports.OrganizationCodeResponseDto = exports.OrganizationResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class OrganizationResponseDto {
}
exports.OrganizationResponseDto = OrganizationResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체 id' }),
    __metadata("design:type", Number)
], OrganizationResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체명' }),
    __metadata("design:type", String)
], OrganizationResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체 코드' }),
    __metadata("design:type", String)
], OrganizationResponseDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계약 수' }),
    __metadata("design:type", Number)
], OrganizationResponseDto.prototype, "contractCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '사용 수 (단체 코드를 등록한 유저 수)' }),
    __metadata("design:type", Number)
], OrganizationResponseDto.prototype, "usedCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '생성 일시' }),
    __metadata("design:type", Date)
], OrganizationResponseDto.prototype, "createdAt", void 0);
class OrganizationCodeResponseDto {
}
exports.OrganizationCodeResponseDto = OrganizationCodeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체 id' }),
    __metadata("design:type", Number)
], OrganizationCodeResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체명' }),
    __metadata("design:type", String)
], OrganizationCodeResponseDto.prototype, "name", void 0);
class OrganizationAdHistoryResponseDto {
}
exports.OrganizationAdHistoryResponseDto = OrganizationAdHistoryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내역 id' }),
    __metadata("design:type", Number)
], OrganizationAdHistoryResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 id' }),
    __metadata("design:type", Number)
], OrganizationAdHistoryResponseDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 이름', required: false }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "userName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 계정', required: false }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체명', required: false }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "companyName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인명' }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "discountName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '광고 방식 (radius/dong)' }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "adType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '발송 대상 (반경/지역)' }),
    __metadata("design:type", String)
], OrganizationAdHistoryResponseDto.prototype, "targetLabel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '대상 수' }),
    __metadata("design:type", Number)
], OrganizationAdHistoryResponseDto.prototype, "targetCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '발송 성공 수' }),
    __metadata("design:type", Number)
], OrganizationAdHistoryResponseDto.prototype, "successCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '발송 일시' }),
    __metadata("design:type", Date)
], OrganizationAdHistoryResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=organization-response.dto.js.map