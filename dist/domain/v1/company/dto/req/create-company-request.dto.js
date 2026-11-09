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
exports.CreateCompanyRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const company_entity_1 = require("../../entities/company.entity");
class CreateCompanyRequestDto {
    toEntity() {
        const entity = new company_entity_1.Company();
        entity.userId = this.userId;
        entity.category = this.category;
        entity.name = this.name;
        entity.description = this.description;
        entity.address = this.address;
        entity.addressDetail = this.addressDetail;
        entity.ownerName = this.ownerName ?? '';
        entity.latitude = this.latitude;
        entity.longitude = this.longitude;
        entity.tel = this.tel;
        entity.active = this.active ?? false;
        entity.actionButtonType = this.actionButtonType;
        entity.actionButtonUrl = this.actionButtonUrl;
        return entity;
    }
}
exports.CreateCompanyRequestDto = CreateCompanyRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 고유키' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCompanyRequestDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '카테고리명' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체명' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 설명' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 주소' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 상세 주소' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "addressDetail", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '대표자명', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "ownerName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCompanyRequestDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCompanyRequestDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전화번호' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화 여부', required: false, default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateCompanyRequestDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '버튼 타입(RESERVE/INFO)', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "actionButtonType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '버튼 URL', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCompanyRequestDto.prototype, "actionButtonUrl", void 0);
//# sourceMappingURL=create-company-request.dto.js.map