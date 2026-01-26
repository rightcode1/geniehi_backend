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
exports.Banner = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
const banner_image_entity_1 = require("./banner-image.entity");
let Banner = class Banner extends custom_base_entity_1.CustomBaseEntity {
};
exports.Banner = Banner;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false, comment: '광고명' }),
    __metadata("design:type", String)
], Banner.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: false, comment: '구분' }),
    __metadata("design:type", String)
], Banner.prototype, "diff", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1024, nullable: true, comment: 'URL' }),
    __metadata("design:type", Object)
], Banner.prototype, "url", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        nullable: false,
        default: true,
        comment: '활성 여부',
    }),
    __metadata("design:type", Boolean)
], Banner.prototype, "active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true, comment: '시작일' }),
    __metadata("design:type", Object)
], Banner.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true, comment: '마감일' }),
    __metadata("design:type", Object)
], Banner.prototype, "endAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, default: 0, comment: '노출수' }),
    __metadata("design:type", Number)
], Banner.prototype, "impressionCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: false, default: 0, comment: '조회수' }),
    __metadata("design:type", Number)
], Banner.prototype, "clickCount", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => banner_image_entity_1.BannerImage, (image) => image.banner, { cascade: true }),
    __metadata("design:type", Array)
], Banner.prototype, "images", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => banner_image_entity_1.BannerImage, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'thumbnailImageId' }),
    __metadata("design:type", Object)
], Banner.prototype, "thumbnail", void 0);
exports.Banner = Banner = __decorate([
    (0, typeorm_1.Entity)({
        name: 'banner',
        comment: '광고 배너',
    })
], Banner);
//# sourceMappingURL=banner.entity.js.map