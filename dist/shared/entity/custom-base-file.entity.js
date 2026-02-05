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
exports.CustomBaseFileEntity = void 0;
const custom_base_entity_1 = require("./custom-base.entity");
const typeorm_1 = require("typeorm");
class CustomBaseFileEntity extends custom_base_entity_1.CustomBaseEntity {
}
exports.CustomBaseFileEntity = CustomBaseFileEntity;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '파일 경로',
    }),
    __metadata("design:type", String)
], CustomBaseFileEntity.prototype, "url", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '파일 사이즈',
    }),
    __metadata("design:type", Number)
], CustomBaseFileEntity.prototype, "size", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '파일명',
    }),
    __metadata("design:type", String)
], CustomBaseFileEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '파일 타입',
    }),
    __metadata("design:type", String)
], CustomBaseFileEntity.prototype, "type", void 0);
//# sourceMappingURL=custom-base-file.entity.js.map