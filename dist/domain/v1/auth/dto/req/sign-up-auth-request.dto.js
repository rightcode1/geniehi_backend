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
exports.SignUpAuthRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const role_enum_1 = require("../../../../../shared/enum/role.enum");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const user_entity_1 = require("../../../user/entities/user.entity");
const bcrypt_utils_1 = require("../../../../../shared/utils/bcrypt.utils");
const cipher_utils_1 = require("../../../../../shared/utils/cipher.utils");
const sns_type_enum_1 = require("../../../../../shared/enum/sns-type.enum");
const user_gender_enum_1 = require("../../../user/enum/user-gender.enum");
class SignUpAuthRequestDto {
    async toEntity() {
        return new user_entity_1.User({
            username: `${this.provider}${this.username}`,
            password: await bcrypt_utils_1.BcryptUtils.encrypt('rightcode1234!'),
            role: this.role,
            provider: this.provider,
            tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(this.tel?.trim() || ''),
            name: this.name?.trim() || '',
            gender: this.gender,
            affiliationName: this.affiliationName?.trim() || undefined,
        });
    }
}
exports.SignUpAuthRequestDto = SignUpAuthRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: `권한 (${Object.keys(role_enum_1.RoleEnum)})`,
        enum: role_enum_1.RoleEnum,
    }),
    (0, class_validator_1.IsEnum)(role_enum_1.RoleEnum),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: `SNS 구분 (${Object.keys(sns_type_enum_1.SnsTypeEnum)})`,
        enum: sns_type_enum_1.SnsTypeEnum,
    }),
    (0, class_validator_1.IsEnum)(sns_type_enum_1.SnsTypeEnum),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "provider", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'SNS 액세스 토큰. NAVER 는 필수, KAKAO 는 전달 시 검증(KAKAO_TOKEN_REQUIRED=true 이면 필수)하며, 서버가 SNS 서버에 조회하여 계정 소유자를 검증한다. APPLE 은 identityToken(JWT)을 필수로 전달한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "snsAccessToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Apple 로그인 authorizationCode (APPLE 계정만, 선택). 서버가 refresh token 으로 교환·보관하여 회원탈퇴 시 Apple 토큰 revoke 에 사용한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "appleAuthorizationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '연락처', required: false }),
    (0, class_transformer_1.Transform)(({ value }) => {
        const text = (value ?? '').toString().trim();
        return text.length > 0 ? text : undefined;
    }),
    (0, class_validator_1.ValidateIf)((_, value) => value !== undefined && value !== null && value !== ''),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d{3}\d{3,4}\d{4}$/),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실명', required: false }),
    (0, class_transformer_1.Transform)(({ value }) => {
        const text = (value ?? '').toString().trim();
        return text.length > 0 ? text : undefined;
    }),
    (0, class_validator_1.ValidateIf)((_, value) => value !== undefined && value !== null && value !== ''),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '소속단체명', required: false }),
    (0, class_validator_1.ValidateIf)((_, value) => value !== undefined && value !== null && value !== ''),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "affiliationName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '성별', enum: user_gender_enum_1.UserGenderEnum }),
    (0, class_validator_1.IsEnum)(user_gender_enum_1.UserGenderEnum),
    __metadata("design:type", String)
], SignUpAuthRequestDto.prototype, "gender", void 0);
//# sourceMappingURL=sign-up-auth-request.dto.js.map