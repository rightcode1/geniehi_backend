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
exports.DiscountBookmark = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
const discount_entity_1 = require("./discount.entity");
let DiscountBookmark = class DiscountBookmark extends custom_base_entity_1.CustomBaseEntity {
};
exports.DiscountBookmark = DiscountBookmark;
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '유저 고유키' }),
    __metadata("design:type", Number)
], DiscountBookmark.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '할인 고유키' }),
    __metadata("design:type", Number)
], DiscountBookmark.prototype, "discountId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], DiscountBookmark.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => discount_entity_1.Discount),
    (0, typeorm_1.JoinColumn)({ name: 'discountId' }),
    __metadata("design:type", discount_entity_1.Discount)
], DiscountBookmark.prototype, "discount", void 0);
exports.DiscountBookmark = DiscountBookmark = __decorate([
    (0, typeorm_1.Entity)({ comment: '할인 찜(즐겨찾기)' }),
    (0, typeorm_1.Unique)('UQ_discount_bookmark_user_discount', ['userId', 'discountId'])
], DiscountBookmark);
//# sourceMappingURL=discount-bookmark.entity.js.map