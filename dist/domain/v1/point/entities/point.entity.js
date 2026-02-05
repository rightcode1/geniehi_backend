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
exports.Point = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
let Point = class Point extends custom_base_entity_1.CustomBaseEntity {
};
exports.Point = Point;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '유저 id',
    }),
    __metadata("design:type", Number)
], Point.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '제목' }),
    __metadata("design:type", String)
], Point.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '하트 수' }),
    __metadata("design:type", Number)
], Point.prototype, "heartCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '결제 금액' }),
    __metadata("design:type", Number)
], Point.prototype, "price", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, comment: '상태' }),
    __metadata("design:type", String)
], Point.prototype, "status", void 0);
exports.Point = Point = __decorate([
    (0, typeorm_1.Entity)({
        comment: '포인트',
    })
], Point);
//# sourceMappingURL=point.entity.js.map