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
exports.InterestResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class InterestResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.InterestResponseDto = InterestResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], InterestResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 토큰' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], InterestResponseDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '카테고리' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InterestResponseDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지역' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InterestResponseDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '선택 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InterestResponseDto.prototype, "isChoice", void 0);
//# sourceMappingURL=interest-response.dto.js.map