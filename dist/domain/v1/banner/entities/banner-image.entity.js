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
exports.BannerImage = void 0;
const custom_base_file_entity_1 = require("../../../../shared/entity/custom-base-file.entity");
const typeorm_1 = require("typeorm");
const banner_entity_1 = require("./banner.entity");
let BannerImage = class BannerImage extends custom_base_file_entity_1.CustomBaseFileEntity {
};
exports.BannerImage = BannerImage;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '광고 배너 고유키',
    }),
    __metadata("design:type", Number)
], BannerImage.prototype, "bannerId", void 0);
__decorate([
    (0, typeorm_1.JoinColumn)({ name: 'bannerId' }),
    (0, typeorm_1.ManyToOne)(() => banner_entity_1.Banner, (banner) => banner.images),
    __metadata("design:type", banner_entity_1.Banner)
], BannerImage.prototype, "banner", void 0);
exports.BannerImage = BannerImage = __decorate([
    (0, typeorm_1.Entity)({
        comment: '광고 배너 이미지',
    })
], BannerImage);
//# sourceMappingURL=banner-image.entity.js.map