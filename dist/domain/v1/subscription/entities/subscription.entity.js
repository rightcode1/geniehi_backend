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
exports.Subscription = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
const subscription_platform_enum_1 = require("../enum/subscription-platform.enum");
const subscription_status_enum_1 = require("../enum/subscription-status.enum");
let Subscription = class Subscription extends custom_base_entity_1.CustomBaseEntity {
};
exports.Subscription = Subscription;
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '유저 id' }),
    __metadata("design:type", Number)
], Subscription.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: subscription_platform_enum_1.SubscriptionPlatformEnum,
        nullable: false,
        comment: '결제 플랫폼 (IOS/ANDROID)',
    }),
    __metadata("design:type", String)
], Subscription.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '스토어 상품 id' }),
    __metadata("design:type", String)
], Subscription.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '스토어 구독 고유키 (IOS: originalTransactionId / ANDROID: purchaseToken)',
    }),
    __metadata("design:type", String)
], Subscription.prototype, "storeKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: true,
        comment: '최근 거래 id (IOS: transactionId / ANDROID: orderId)',
    }),
    __metadata("design:type", String)
], Subscription.prototype, "latestTransactionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: subscription_status_enum_1.SubscriptionStatusEnum,
        nullable: false,
        comment: '구독 상태',
    }),
    __metadata("design:type", String)
], Subscription.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        nullable: true,
        comment: '만료(다음 결제) 일시',
    }),
    __metadata("design:type", Date)
], Subscription.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, default: false, comment: '자동 갱신 여부' }),
    __metadata("design:type", Boolean)
], Subscription.prototype, "autoRenewing", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '스토어 환경 (Production/Sandbox/Test)' }),
    __metadata("design:type", String)
], Subscription.prototype, "environment", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], Subscription.prototype, "user", void 0);
exports.Subscription = Subscription = __decorate([
    (0, typeorm_1.Entity)({
        comment: '인앱 정기 구독',
    })
], Subscription);
//# sourceMappingURL=subscription.entity.js.map