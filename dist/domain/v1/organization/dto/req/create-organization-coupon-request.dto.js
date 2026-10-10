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
exports.CreateOrganizationCouponRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const create_coupon_request_dto_1 = require("../../../coupon/dto/req/create-coupon-request.dto");
const organization_coupon_entity_1 = require("../../entities/organization-coupon.entity");
const toKstDate = (value, endOfDay) => /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}+09:00`)
    : new Date(value);
class CreateOrganizationCouponRequestDto {
    toEntity(organizationId) {
        const entity = new organization_coupon_entity_1.OrganizationCoupon();
        const isNationwide = this.type === '전국';
        entity.organizationId = organizationId;
        entity.name = this.name.trim();
        entity.type = this.type;
        entity.distanceKm = isNationwide
            ? null
            : Number(this.type.replace('km', ''));
        entity.isNationwide = isNationwide;
        entity.perUserLimit = this.perUserLimit;
        entity.startAt = toKstDate(this.startAt, false);
        entity.endAt = toKstDate(this.endAt, true);
        return entity;
    }
}
exports.CreateOrganizationCouponRequestDto = CreateOrganizationCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰명' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateOrganizationCouponRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰 종류', enum: create_coupon_request_dto_1.COUPON_TYPES }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(create_coupon_request_dto_1.COUPON_TYPES),
    __metadata("design:type", String)
], CreateOrganizationCouponRequestDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '인당 사용 개수', minimum: 1, maximum: 100 }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateOrganizationCouponRequestDto.prototype, "perUserLimit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일 (YYYY-MM-DD)' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateOrganizationCouponRequestDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일 (YYYY-MM-DD, 당일까지 사용 가능)' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateOrganizationCouponRequestDto.prototype, "endAt", void 0);
//# sourceMappingURL=create-organization-coupon-request.dto.js.map