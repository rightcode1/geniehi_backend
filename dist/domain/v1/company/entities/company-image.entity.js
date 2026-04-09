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
exports.CompanyImage = void 0;
const custom_base_file_entity_1 = require("../../../../shared/entity/custom-base-file.entity");
const typeorm_1 = require("typeorm");
const company_entity_1 = require("./company.entity");
let CompanyImage = class CompanyImage extends custom_base_file_entity_1.CustomBaseFileEntity {
};
exports.CompanyImage = CompanyImage;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '업체 고유키',
    }),
    __metadata("design:type", Number)
], CompanyImage.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: 0,
        comment: '노출 순서',
    }),
    __metadata("design:type", Number)
], CompanyImage.prototype, "displayOrder", void 0);
__decorate([
    (0, typeorm_1.JoinColumn)({ name: 'companyId' }),
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (company) => company.images),
    __metadata("design:type", company_entity_1.Company)
], CompanyImage.prototype, "company", void 0);
exports.CompanyImage = CompanyImage = __decorate([
    (0, typeorm_1.Entity)({
        comment: '업체 이미지',
    })
], CompanyImage);
//# sourceMappingURL=company-image.entity.js.map