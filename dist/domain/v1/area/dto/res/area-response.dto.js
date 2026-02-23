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
exports.AreaResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
class AreaResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.AreaResponseDto = AreaResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], AreaResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AreaResponseDto.prototype, "si", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AreaResponseDto.prototype, "gu", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '동', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AreaResponseDto.prototype, "dong", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '주소' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AreaResponseDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], AreaResponseDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], AreaResponseDto.prototype, "longitude", void 0);
//# sourceMappingURL=area-response.dto.js.map