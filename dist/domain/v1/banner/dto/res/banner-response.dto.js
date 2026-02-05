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
exports.BannerResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const common_image_response_dto_1 = require("../../../../../shared/dto/common-image-response.dto");
class BannerResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.BannerResponseDto = BannerResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], BannerResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '광고명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], BannerResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구분' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], BannerResponseDto.prototype, "diff", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], BannerResponseDto.prototype, "url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], BannerResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시작일', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], BannerResponseDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '마감일', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], BannerResponseDto.prototype, "endAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '노출수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], BannerResponseDto.prototype, "impressionCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '조회수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], BannerResponseDto.prototype, "clickCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '이미지 리스트', type: [common_image_response_dto_1.CommonImageResponseDto] }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => common_image_response_dto_1.CommonImageResponseDto),
    __metadata("design:type", Array)
], BannerResponseDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '썸네일 이미지',
        type: common_image_response_dto_1.CommonImageResponseDto,
        required: false,
    }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => common_image_response_dto_1.CommonImageResponseDto),
    __metadata("design:type", common_image_response_dto_1.CommonImageResponseDto)
], BannerResponseDto.prototype, "thumbnail", void 0);
//# sourceMappingURL=banner-response.dto.js.map