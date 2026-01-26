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
exports.DiscountStat = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const discount_entity_1 = require("./discount.entity");
let DiscountStat = class DiscountStat extends custom_base_entity_1.CustomBaseEntity {
};
exports.DiscountStat = DiscountStat;
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, comment: '할인 고유키' }),
    __metadata("design:type", Number)
], DiscountStat.prototype, "discountId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => discount_entity_1.Discount, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'discountId' }),
    __metadata("design:type", discount_entity_1.Discount)
], DiscountStat.prototype, "discount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: false, comment: '집계일(YYYY-MM-DD)' }),
    __metadata("design:type", String)
], DiscountStat.prototype, "date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, default: 0, comment: '노출수' }),
    __metadata("design:type", Number)
], DiscountStat.prototype, "impressionCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, default: 0, comment: '클릭수' }),
    __metadata("design:type", Number)
], DiscountStat.prototype, "clickCount", void 0);
exports.DiscountStat = DiscountStat = __decorate([
    (0, typeorm_1.Entity)({ name: 'discount_stat', comment: '할인 노출/클릭 일별 통계' }),
    (0, typeorm_1.Index)(['discountId', 'date'], { unique: true })
], DiscountStat);
//# sourceMappingURL=discount-stat.entity.js.map