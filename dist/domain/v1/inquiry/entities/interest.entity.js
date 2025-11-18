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
exports.Interest = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
let Interest = class Interest extends custom_base_entity_1.CustomBaseEntity {
};
exports.Interest = Interest;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '유저 토큰',
    }),
    __metadata("design:type", String)
], Interest.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '카테고리명' }),
    __metadata("design:type", String)
], Interest.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '지역' }),
    __metadata("design:type", String)
], Interest.prototype, "region", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '선택 여부' }),
    __metadata("design:type", Boolean)
], Interest.prototype, "isChoice", void 0);
exports.Interest = Interest = __decorate([
    (0, typeorm_1.Entity)({
        comment: '관심 정보',
    })
], Interest);
//# sourceMappingURL=interest.entity.js.map