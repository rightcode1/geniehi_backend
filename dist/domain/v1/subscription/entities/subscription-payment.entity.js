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
exports.SubscriptionPayment = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
const subscription_platform_enum_1 = require("../enum/subscription-platform.enum");
const subscription_entity_1 = require("./subscription.entity");
let SubscriptionPayment = class SubscriptionPayment extends custom_base_entity_1.CustomBaseEntity {
};
exports.SubscriptionPayment = SubscriptionPayment;
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '구독 id' }),
    __metadata("design:type", Number)
], SubscriptionPayment.prototype, "subscriptionId", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '유저 id' }),
    __metadata("design:type", Number)
], SubscriptionPayment.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: subscription_platform_enum_1.SubscriptionPlatformEnum,
        nullable: false,
        comment: '결제 플랫폼 (IOS/ANDROID)',
    }),
    __metadata("design:type", String)
], SubscriptionPayment.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '스토어 상품 id' }),
    __metadata("design:type", String)
], SubscriptionPayment.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.Index)({ unique: true }),
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '스토어 거래 id (IOS: transactionId / ANDROID: orderId)',
    }),
    __metadata("design:type", String)
], SubscriptionPayment.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, comment: '결제 금액 (원)' }),
    __metadata("design:type", Number)
], SubscriptionPayment.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: false, comment: '결제(기록) 일시' }),
    __metadata("design:type", Date)
], SubscriptionPayment.prototype, "paidAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        nullable: true,
        comment: '이 결제로 이용 가능한 기간의 끝',
    }),
    __metadata("design:type", Object)
], SubscriptionPayment.prototype, "periodEndAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', nullable: true, comment: '스토어 환경' }),
    __metadata("design:type", Object)
], SubscriptionPayment.prototype, "environment", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true, comment: '환불일' }),
    __metadata("design:type", Object)
], SubscriptionPayment.prototype, "refundedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', nullable: true, comment: '환불 사유' }),
    __metadata("design:type", Object)
], SubscriptionPayment.prototype, "refundReason", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => subscription_entity_1.Subscription, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'subscriptionId' }),
    __metadata("design:type", subscription_entity_1.Subscription)
], SubscriptionPayment.prototype, "subscription", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], SubscriptionPayment.prototype, "user", void 0);
exports.SubscriptionPayment = SubscriptionPayment = __decorate([
    (0, typeorm_1.Entity)({
        comment: '회비(정기 구독) 결제 내역',
    })
], SubscriptionPayment);
//# sourceMappingURL=subscription-payment.entity.js.map