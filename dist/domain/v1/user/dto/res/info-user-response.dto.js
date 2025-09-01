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
exports.InfoUserResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const role_enum_1 = require("../../../../../shared/enum/role.enum");
const local_time_transform_decorator_1 = require("../../../../../shared/decorator/local-time-transform.decorator");
class InfoUserResponseDto {
}
exports.InfoUserResponseDto = InfoUserResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], InfoUserResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InfoUserResponseDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InfoUserResponseDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '연락처' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InfoUserResponseDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실명' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InfoUserResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '일 급여' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], InfoUserResponseDto.prototype, "pay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '출고관리 권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPermissionRelease", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '반품관리 권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPermissionReturn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지출관리 권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPermissionOutcome", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전달사항 권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPermissionReport", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '회사 지출관리 권한' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPermissionCompanyOutcome", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '메모', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], InfoUserResponseDto.prototype, "memo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '푸시 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], InfoUserResponseDto.prototype, "isPush", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '가입일' }),
    (0, class_transformer_1.Expose)(),
    (0, local_time_transform_decorator_1.LocalTimeTransform)(),
    __metadata("design:type", Date)
], InfoUserResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=info-user-response.dto.js.map