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
exports.Template = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
const discount_entity_1 = require("../../discount/entities/discount.entity");
let Template = class Template extends custom_base_entity_1.CustomBaseEntity {
};
exports.Template = Template;
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0, nullable: false, comment: '우선순위' }),
    __metadata("design:type", Number)
], Template.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false, comment: '제목' }),
    __metadata("design:type", String)
], Template.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: false, comment: '구분' }),
    __metadata("design:type", String)
], Template.prototype, "diff", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 10,
        scale: 6,
        nullable: false,
        comment: '위도',
    }),
    __metadata("design:type", Number)
], Template.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        precision: 10,
        scale: 6,
        nullable: false,
        comment: '경도',
    }),
    __metadata("design:type", Number)
], Template.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, comment: '제한거리(m)' }),
    __metadata("design:type", Number)
], Template.prototype, "distance", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => discount_entity_1.Discount, (d) => d.templates, { eager: false }),
    (0, typeorm_1.JoinTable)({
        name: 'template_discount',
        joinColumn: { name: 'templateId', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'discountId', referencedColumnName: 'id' },
    }),
    __metadata("design:type", Array)
], Template.prototype, "discounts", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        nullable: false,
        default: true,
        comment: '활성 여부',
    }),
    __metadata("design:type", Boolean)
], Template.prototype, "active", void 0);
exports.Template = Template = __decorate([
    (0, typeorm_1.Entity)({ name: 'template', comment: '템플릿' })
], Template);
//# sourceMappingURL=template.entity.js.map