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
exports.CreateBulkCouponRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const create_coupon_request_dto_1 = require("./create-coupon-request.dto");
class CreateBulkCouponRequestDto {
}
exports.CreateBulkCouponRequestDto = CreateBulkCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '쿠폰을 발급할 업체 고유키 목록',
        type: [Number],
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(1000),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)({ each: true }),
    __metadata("design:type", Array)
], CreateBulkCouponRequestDto.prototype, "companyIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰명' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBulkCouponRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '쿠폰 종류', enum: create_coupon_request_dto_1.COUPON_TYPES }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(create_coupon_request_dto_1.COUPON_TYPES),
    __metadata("design:type", String)
], CreateBulkCouponRequestDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBulkCouponRequestDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBulkCouponRequestDto.prototype, "endAt", void 0);
//# sourceMappingURL=create-bulk-coupon-request.dto.js.map