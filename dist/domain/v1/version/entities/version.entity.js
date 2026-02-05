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
exports.Version = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let Version = class Version extends custom_base_entity_1.CustomBaseEntity {
};
exports.Version = Version;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: 1,
        comment: '안드로이드 앱 버전',
    }),
    __metadata("design:type", Number)
], Version.prototype, "aosVer", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: 1,
        comment: '아이폰 앱 버전',
    }),
    __metadata("design:type", Number)
], Version.prototype, "iosVer", void 0);
exports.Version = Version = __decorate([
    (0, typeorm_1.Entity)({
        comment: '앱 버전',
    })
], Version);
//# sourceMappingURL=version.entity.js.map