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
exports.PurchaseCouponRequestDto = exports.PURCHASED_COUPON_VALID_MONTHS = exports.COUPON_PRODUCTS = void 0;
exports.isCouponProductId = isCouponProductId;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const subscription_platform_enum_1 = require("../../../subscription/enum/subscription-platform.enum");
exports.COUPON_PRODUCTS = {
    alarm_10: { distanceKm: 1, price: 3000 },
    alarm_20: { distanceKm: 2, price: 6000 },
    alarm_30: { distanceKm: 3, price: 9000 },
    alarm_40: { distanceKm: 4, price: 12000 },
    alarm_50: { distanceKm: 5, price: 15000 },
    alarm_60: { distanceKm: 6, price: 18000 },
};
function isCouponProductId(id) {
    return Object.keys(exports.COUPON_PRODUCTS).includes(id);
}
exports.PURCHASED_COUPON_VALID_MONTHS = 12;
class PurchaseCouponRequestDto {
}
exports.PurchaseCouponRequestDto = PurchaseCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '결제 플랫폼', enum: subscription_platform_enum_1.SubscriptionPlatformEnum }),
    (0, class_validator_1.IsEnum)(subscription_platform_enum_1.SubscriptionPlatformEnum),
    __metadata("design:type", String)
], PurchaseCouponRequestDto.prototype, "platform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[IOS] 거래 id (PurchaseDetails.purchaseID)',
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((dto) => dto.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.IOS),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PurchaseCouponRequestDto.prototype, "transactionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[ANDROID] 구매 토큰 (PurchaseDetails.verificationData.serverVerificationData)',
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((dto) => dto.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PurchaseCouponRequestDto.prototype, "purchaseToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[ANDROID] 인앱 상품 id (구글 구매 조회에 필요)',
        enum: Object.keys(exports.COUPON_PRODUCTS),
        required: false,
    }),
    (0, class_validator_1.ValidateIf)((dto) => dto.platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(Object.keys(exports.COUPON_PRODUCTS)),
    __metadata("design:type", String)
], PurchaseCouponRequestDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '쿠폰을 받을 업체 id. 생략하면 내 첫 번째 업체',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], PurchaseCouponRequestDto.prototype, "companyId", void 0);
//# sourceMappingURL=purchase-coupon-request.dto.js.map