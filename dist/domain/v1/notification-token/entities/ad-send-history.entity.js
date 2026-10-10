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
exports.AdSendHistory = exports.AdPaymentTypeEnum = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
const company_entity_1 = require("../../company/entities/company.entity");
var AdPaymentTypeEnum;
(function (AdPaymentTypeEnum) {
    AdPaymentTypeEnum["ORGANIZATION"] = "ORGANIZATION";
    AdPaymentTypeEnum["POINT"] = "POINT";
    AdPaymentTypeEnum["COUPON"] = "COUPON";
    AdPaymentTypeEnum["ORGANIZATION_COUPON"] = "ORGANIZATION_COUPON";
})(AdPaymentTypeEnum || (exports.AdPaymentTypeEnum = AdPaymentTypeEnum = {}));
let AdSendHistory = class AdSendHistory extends custom_base_entity_1.CustomBaseEntity {
};
exports.AdSendHistory = AdSendHistory;
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '발송한 유저 id' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 id' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인 id' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "discountId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인명 (발송 시점)' }),
    __metadata("design:type", String)
], AdSendHistory.prototype, "discountName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '광고 방식 (radius/dong)' }),
    __metadata("design:type", String)
], AdSendHistory.prototype, "adType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 500,
        nullable: false,
        comment: '발송 대상 (반경/지역)',
    }),
    __metadata("design:type", String)
], AdSendHistory.prototype, "targetLabel", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, comment: '대상 수' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "targetCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, comment: '발송 성공 수' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "successCount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: AdPaymentTypeEnum,
        nullable: false,
        comment: '결제 방식',
    }),
    __metadata("design:type", String)
], AdSendHistory.prototype, "paymentType", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: true, comment: '발송 시점의 소속 단체 id' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "organizationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '사용한 단체 쿠폰 id' }),
    __metadata("design:type", Number)
], AdSendHistory.prototype, "organizationCouponId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { createForeignKeyConstraints: false }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], AdSendHistory.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { createForeignKeyConstraints: false }),
    (0, typeorm_1.JoinColumn)({ name: 'companyId' }),
    __metadata("design:type", company_entity_1.Company)
], AdSendHistory.prototype, "company", void 0);
exports.AdSendHistory = AdSendHistory = __decorate([
    (0, typeorm_1.Entity)({
        comment: '손님 불러오기(지역 할인 광고) 발송 내역',
    })
], AdSendHistory);
//# sourceMappingURL=ad-send-history.entity.js.map