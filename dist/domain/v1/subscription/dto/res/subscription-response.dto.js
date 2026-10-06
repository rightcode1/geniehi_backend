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
exports.SubscriptionResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const subscription_platform_enum_1 = require("../../enum/subscription-platform.enum");
const subscription_status_enum_1 = require("../../enum/subscription-status.enum");
class SubscriptionResponseDto {
}
exports.SubscriptionResponseDto = SubscriptionResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구독 혜택 이용 가능 여부' }),
    __metadata("design:type", Boolean)
], SubscriptionResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '구독 상태',
        enum: subscription_status_enum_1.SubscriptionStatusEnum,
        required: false,
    }),
    __metadata("design:type", String)
], SubscriptionResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '결제 플랫폼',
        enum: subscription_platform_enum_1.SubscriptionPlatformEnum,
        required: false,
    }),
    __metadata("design:type", String)
], SubscriptionResponseDto.prototype, "platform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '스토어 상품 id', required: false }),
    __metadata("design:type", String)
], SubscriptionResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '만료(다음 결제) 일시', required: false }),
    __metadata("design:type", Date)
], SubscriptionResponseDto.prototype, "expiresAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '자동 갱신 여부', required: false }),
    __metadata("design:type", Boolean)
], SubscriptionResponseDto.prototype, "autoRenewing", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구독 시작 일시', required: false }),
    __metadata("design:type", Date)
], SubscriptionResponseDto.prototype, "startedAt", void 0);
//# sourceMappingURL=subscription-response.dto.js.map