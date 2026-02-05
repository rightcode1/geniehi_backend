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
exports.CreateBannerRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const banner_entity_1 = require("../../entities/banner.entity");
class CreateBannerRequestDto {
    toEntity() {
        const entity = new banner_entity_1.Banner();
        entity.name = this.name;
        entity.diff = this.diff;
        entity.url = this.url ?? null;
        entity.active = this.active;
        entity.startAt = this.startAt ? new Date(this.startAt) : null;
        entity.endAt = this.endAt ? new Date(this.endAt) : null;
        return entity;
    }
}
exports.CreateBannerRequestDto = CreateBannerRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '광고명' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateBannerRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구분' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateBannerRequestDto.prototype, "diff", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateBannerRequestDto.prototype, "url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성 여부' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Boolean)
], CreateBannerRequestDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBannerRequestDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBannerRequestDto.prototype, "endAt", void 0);
//# sourceMappingURL=create-banner-request.dto.js.map