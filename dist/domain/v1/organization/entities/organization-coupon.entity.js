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
exports.OrganizationCoupon = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const organization_entity_1 = require("./organization.entity");
let OrganizationCoupon = class OrganizationCoupon extends custom_base_entity_1.CustomBaseEntity {
};
exports.OrganizationCoupon = OrganizationCoupon;
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ nullable: false, comment: '단체 id' }),
    __metadata("design:type", Number)
], OrganizationCoupon.prototype, "organizationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => organization_entity_1.Organization, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'organizationId' }),
    __metadata("design:type", organization_entity_1.Organization)
], OrganizationCoupon.prototype, "organization", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '쿠폰명' }),
    __metadata("design:type", String)
], OrganizationCoupon.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '쿠폰 종류' }),
    __metadata("design:type", String)
], OrganizationCoupon.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true, comment: '반경 km' }),
    __metadata("design:type", Object)
], OrganizationCoupon.prototype, "distanceKm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        nullable: false,
        default: false,
        comment: '전국 쿠폰 여부',
    }),
    __metadata("design:type", Boolean)
], OrganizationCoupon.prototype, "isNationwide", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        nullable: false,
        default: 1,
        comment: '인당 사용 개수',
    }),
    __metadata("design:type", Number)
], OrganizationCoupon.prototype, "perUserLimit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: false, comment: '시작일' }),
    __metadata("design:type", Date)
], OrganizationCoupon.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: false, comment: '마감일' }),
    __metadata("design:type", Date)
], OrganizationCoupon.prototype, "endAt", void 0);
exports.OrganizationCoupon = OrganizationCoupon = __decorate([
    (0, typeorm_1.Entity)({
        comment: '단체 쿠폰 (단체 회원이 손님 불러오기 시 인당 사용 개수만큼 사용)',
    })
], OrganizationCoupon);
//# sourceMappingURL=organization-coupon.entity.js.map