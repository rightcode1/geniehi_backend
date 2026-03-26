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
exports.GeocodeResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class GeocodeResponseDto {
}
exports.GeocodeResponseDto = GeocodeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '검색 주소' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], GeocodeResponseDto.prototype, "query", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '정규화 주소' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], GeocodeResponseDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '위도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], GeocodeResponseDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '경도' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], GeocodeResponseDto.prototype, "longitude", void 0);
//# sourceMappingURL=geocode-response.dto.js.map