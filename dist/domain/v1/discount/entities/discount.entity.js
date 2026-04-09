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
exports.Discount = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../company/entities/company.entity");
const discount_image_entity_1 = require("./discount-image.entity");
const template_entity_1 = require("../../template/entities/template.entity");
let Discount = class Discount extends custom_base_entity_1.CustomBaseEntity {
};
exports.Discount = Discount;
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 고유키' }),
    __metadata("design:type", Number)
], Discount.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'simple-array',
        nullable: false,
        comment: '1차 카테고리 리스트',
    }),
    __metadata("design:type", Array)
], Discount.prototype, "category1", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'simple-array',
        nullable: false,
        comment: '2차 카테고리 리스트',
    }),
    __metadata("design:type", Array)
], Discount.prototype, "category2", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인명' }),
    __metadata("design:type", String)
], Discount.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인 설명' }),
    __metadata("design:type", String)
], Discount.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '정가' }),
    __metadata("design:type", Number)
], Discount.prototype, "price", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인가' }),
    __metadata("design:type", Number)
], Discount.prototype, "discountPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: 'URL' }),
    __metadata("design:type", String)
], Discount.prototype, "url", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamp',
        nullable: true,
        comment: '최근 광고 시작 시각',
    }),
    __metadata("design:type", Object)
], Discount.prototype, "adStartedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0, nullable: false, comment: '우선순위' }),
    __metadata("design:type", Number)
], Discount.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (company) => company.discounts),
    (0, typeorm_1.JoinColumn)({ name: 'companyId' }),
    __metadata("design:type", company_entity_1.Company)
], Discount.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => discount_image_entity_1.DiscountImage, (image) => image.discount, { cascade: true }),
    __metadata("design:type", Array)
], Discount.prototype, "images", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => template_entity_1.Template, (t) => t.discounts),
    __metadata("design:type", Array)
], Discount.prototype, "templates", void 0);
exports.Discount = Discount = __decorate([
    (0, typeorm_1.Entity)({ comment: '할인 정보' })
], Discount);
//# sourceMappingURL=discount.entity.js.map