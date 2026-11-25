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
exports.SignInAuthRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class SignInAuthRequestDto {
}
exports.SignInAuthRequestDto = SignInAuthRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignInAuthRequestDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '패스워드' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignInAuthRequestDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'SNS 액세스 토큰. NAVER 계정은 필수, KAKAO 계정은 전달 시 검증(KAKAO_TOKEN_REQUIRED=true 이면 필수)하며, 서버가 SNS 서버에 조회하여 계정 소유자를 검증한다. APPLE 계정은 identityToken(JWT)을 필수로 전달한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignInAuthRequestDto.prototype, "snsAccessToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Apple 로그인 authorizationCode (APPLE 계정만, 선택). 서버가 refresh token 으로 교환·보관하여 회원탈퇴 시 Apple 토큰 revoke 에 사용한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignInAuthRequestDto.prototype, "appleAuthorizationCode", void 0);
//# sourceMappingURL=sign-in-auth-request.dto.js.map