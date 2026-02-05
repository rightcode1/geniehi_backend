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
exports.PointResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class PointResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.PointResponseDto = PointResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 id' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PointResponseDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 이름', required: false }),
    (0, class_transformer_1.Expose)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], PointResponseDto.prototype, "userName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 계정', required: false }),
    (0, class_transformer_1.Expose)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], PointResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 연락처', required: false }),
    (0, class_transformer_1.Expose)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], PointResponseDto.prototype, "userTel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], PointResponseDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '하트 수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], PointResponseDto.prototype, "heartCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '결제 금액' }),
    (0, class_transformer_1.Expose)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], PointResponseDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '상태' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], PointResponseDto.prototype, "status", void 0);
//# sourceMappingURL=point-response.dto.js.map