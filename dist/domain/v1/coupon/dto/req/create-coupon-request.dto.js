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
exports.CreateCouponRequestDto = exports.COUPON_TYPES = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const coupon_entity_1 = require("../../entities/coupon.entity");
exports.COUPON_TYPES = [
    '1km',
    '2km',
    '3km',
    '4km',
    '5km',
    '6km',
    '7km',
    '8km',
    '9km',
    '10km',
    '30km',
    '50km',
    '100km',
    '전국',
];
class CreateCouponRequestDto {
    toEntity() {
        const entity = new coupon_entity_1.Coupon();
        const isNationwide = this.type === '전국';
        entity.companyId = this.companyId;
        entity.name = this.name;
        entity.type = this.type;
        entity.distanceKm = isNationwide
            ? null
            : Number(this.type.replace('km', ''));
        entity.isNationwide = isNationwide;
        entity.startAt = new Date(this.startAt);
        entity.endAt = new Date(this.endAt);
        return entity;
    }
}
exports.CreateCouponRequestDto = CreateCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 고유키' }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateCouponRequestDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰명' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰 종류', enum: exports.COUPON_TYPES }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(exports.COUPON_TYPES),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "endAt", void 0);
//# sourceMappingURL=create-coupon-request.dto.js.map