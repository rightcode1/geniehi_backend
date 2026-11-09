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
exports.Company = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../user/entities/user.entity");
const discount_entity_1 = require("../../discount/entities/discount.entity");
const company_image_entity_1 = require("./company-image.entity");
let Company = class Company extends custom_base_entity_1.CustomBaseEntity {
};
exports.Company = Company;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '유저 고유키',
    }),
    __metadata("design:type", Number)
], Company.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '카테고리명' }),
    __metadata("design:type", String)
], Company.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체명' }),
    __metadata("design:type", String)
], Company.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 설명' }),
    __metadata("design:type", String)
], Company.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 주소' }),
    __metadata("design:type", String)
], Company.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '업체 상세 주소' }),
    __metadata("design:type", String)
], Company.prototype, "addressDetail", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, default: '', comment: '대표자명' }),
    __metadata("design:type", String)
], Company.prototype, "ownerName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: false, comment: '위도' }),
    __metadata("design:type", Number)
], Company.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: false, comment: '경도' }),
    __metadata("design:type", Number)
], Company.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '전화번호' }),
    __metadata("design:type", String)
], Company.prototype, "tel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        default: false,
        nullable: false,
        comment: '활성화 여부',
    }),
    __metadata("design:type", Boolean)
], Company.prototype, "active", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '버튼 타입(RESERVE/INFO)' }),
    __metadata("design:type", String)
], Company.prototype, "actionButtonType", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '버튼 URL' }),
    __metadata("design:type", String)
], Company.prototype, "actionButtonUrl", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.companies),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], Company.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => discount_entity_1.Discount, (discount) => discount.company, { cascade: true }),
    __metadata("design:type", Array)
], Company.prototype, "discounts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => company_image_entity_1.CompanyImage, (image) => image.company, { cascade: true }),
    __metadata("design:type", Array)
], Company.prototype, "images", void 0);
exports.Company = Company = __decorate([
    (0, typeorm_1.Entity)({
        comment: '회사 정보',
    })
], Company);
//# sourceMappingURL=company.entity.js.map