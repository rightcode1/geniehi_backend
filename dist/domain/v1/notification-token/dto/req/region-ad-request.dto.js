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
exports.RegionAdRequestDto = exports.RegionAdTargetRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class RegionAdTargetRequestDto {
}
exports.RegionAdTargetRequestDto = RegionAdTargetRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지역명' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegionAdTargetRequestDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제한 거리(km)' }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(400),
    __metadata("design:type", Number)
], RegionAdTargetRequestDto.prototype, "distanceKm", void 0);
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
        description: '광고 타겟 지역 목록',
        type: [RegionAdTargetRequestDto],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => RegionAdTargetRequestDto),
    __metadata("design:type", Array)
], RegionAdRequestDto.prototype, "targets", void 0);
//# sourceMappingURL=region-ad-request.dto.js.map