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
exports.Coupon = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const company_entity_1 = require("../../company/entities/company.entity");
let Coupon = class Coupon extends custom_base_entity_1.CustomBaseEntity {
};
exports.Coupon = Coupon;
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 고유키' }),
    __metadata("design:type", Number)
], Coupon.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'companyId' }),
    __metadata("design:type", company_entity_1.Company)
], Coupon.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '쿠폰명' }),
    __metadata("design:type", String)
], Coupon.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '쿠폰 종류' }),
    __metadata("design:type", String)
], Coupon.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true, comment: '반경 km' }),
    __metadata("design:type", Object)
], Coupon.prototype, "distanceKm", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', nullable: false, default: false, comment: '전국 쿠폰 여부' }),
    __metadata("design:type", Boolean)
], Coupon.prototype, "isNationwide", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: false, comment: '시작일' }),
    __metadata("design:type", Date)
], Coupon.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: false, comment: '마감일' }),
    __metadata("design:type", Date)
], Coupon.prototype, "endAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true, comment: '사용일' }),
    __metadata("design:type", Object)
], Coupon.prototype, "usedAt", void 0);
exports.Coupon = Coupon = __decorate([
    (0, typeorm_1.Entity)({
        name: 'coupon',
        comment: '광고 반경 쿠폰',
    })
], Coupon);
//# sourceMappingURL=coupon.entity.js.map