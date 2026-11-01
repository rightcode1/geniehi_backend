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
exports.RegionAdRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class RegionAdRequestDto {
}
exports.RegionAdRequestDto = RegionAdRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 ID' }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "discountId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '사용할 쿠폰 ID (couponId 또는 organizationCouponId 중 하나는 필수)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "couponId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '사용할 단체 쿠폰 ID (couponId 와 함께 쓸 수 없음)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "organizationCouponId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "광고 방식 (발송은 'radius' 만 가능, 'dong' 은 미리보기 하위 호환용)",
        enum: ['radius', 'dong'],
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['radius', 'dong']),
    __metadata("design:type", String)
], RegionAdRequestDto.prototype, "adType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '반경 광고 중심 위도',
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((o) => o.adType === 'radius'),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsLatitude)(),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "centerLatitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '반경 광고 중심 경도',
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((o) => o.adType === 'radius'),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsLongitude)(),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "centerLongitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '반경 광고 거리(km)',
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((o) => o.adType === 'radius' && !o.isNationwide),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(400),
    __metadata("design:type", Number)
], RegionAdRequestDto.prototype, "distanceKm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '전국 광고 여부',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Boolean),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RegionAdRequestDto.prototype, "isNationwide", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '동네 기반 광고 대상 지역 목록',
        type: [String],
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((o) => o.adType === 'dong'),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], RegionAdRequestDto.prototype, "regions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '하위 호환용 기존 타겟 목록',
        required: false,
        deprecated: true,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], RegionAdRequestDto.prototype, "targets", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '하위 호환용 기존 반경 광고 중심 지역명',
        required: false,
        deprecated: true,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], RegionAdRequestDto.prototype, "centerRegion", void 0);
//# sourceMappingURL=region-ad-request.dto.js.map