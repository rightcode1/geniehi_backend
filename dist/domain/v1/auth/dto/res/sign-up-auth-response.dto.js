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
exports.SignUpAuthResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const role_enum_1 = require("../../../../../shared/enum/role.enum");
const class_transformer_1 = require("class-transformer");
const sns_type_enum_1 = require("../../../../../shared/enum/sns-type.enum");
class SignUpAuthResponseDto {
}
exports.SignUpAuthResponseDto = SignUpAuthResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], SignUpAuthResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'SNS 타입' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "provider", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '연락처' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '소속단체명', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "affiliationName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '성별' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], SignUpAuthResponseDto.prototype, "birth", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], SignUpAuthResponseDto.prototype, "isActive", void 0);
//# sourceMappingURL=sign-up-auth-response.dto.js.map