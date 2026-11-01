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
exports.OrganizationCouponUse = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
const ad_send_history_entity_1 = require("../../notification-token/entities/ad-send-history.entity");
let OrganizationCouponUse = class OrganizationCouponUse extends custom_base_entity_1.CustomBaseEntity {
};
exports.OrganizationCouponUse = OrganizationCouponUse;
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '단체 쿠폰 id' }),
    __metadata("design:type", Number)
], OrganizationCouponUse.prototype, "organizationCouponId", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '사용한 유저 id' }),
    __metadata("design:type", Number)
], OrganizationCouponUse.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '손님 불러오기 발송 내역 id' }),
    __metadata("design:type", Number)
], OrganizationCouponUse.prototype, "adSendHistoryId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { createForeignKeyConstraints: false }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], OrganizationCouponUse.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ad_send_history_entity_1.AdSendHistory, { createForeignKeyConstraints: false }),
    (0, typeorm_1.JoinColumn)({ name: 'adSendHistoryId' }),
    __metadata("design:type", ad_send_history_entity_1.AdSendHistory)
], OrganizationCouponUse.prototype, "adSendHistory", void 0);
exports.OrganizationCouponUse = OrganizationCouponUse = __decorate([
    (0, typeorm_1.Entity)({
        comment: '단체 쿠폰 사용 내역 (1회 사용당 1행)',
    }),
    (0, typeorm_1.Index)(['organizationCouponId', 'userId'])
], OrganizationCouponUse);
//# sourceMappingURL=organization-coupon-use.entity.js.map