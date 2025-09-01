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
exports.UserAdminUpdateRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class UserAdminUpdateRequestDto {
}
exports.UserAdminUpdateRequestDto = UserAdminUpdateRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UserAdminUpdateRequestDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '비밀번호', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Min)(8),
    (0, class_validator_1.Max)(20),
    __metadata("design:type", String)
], UserAdminUpdateRequestDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '이름', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UserAdminUpdateRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '연락처', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UserAdminUpdateRequestDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '일급여', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UserAdminUpdateRequestDto.prototype, "pay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '특이사항', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UserAdminUpdateRequestDto.prototype, "memo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '출고관리 권한', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isPermissionRelease", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '반품관리 권한', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isPermissionReturn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지출관리 권한', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isPermissionOutcome", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전달사항 권한', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isPermissionReport", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '회사 지출관리 권한', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isPermissionCompanyOutcome", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화', required: false }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UserAdminUpdateRequestDto.prototype, "isActive", void 0);
//# sourceMappingURL=user-admin-update-request.dto.js.map