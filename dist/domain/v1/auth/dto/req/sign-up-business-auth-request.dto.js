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
exports.SignUpBusinessAuthRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const role_enum_1 = require("../../../../../shared/enum/role.enum");
const sns_type_enum_1 = require("../../../../../shared/enum/sns-type.enum");
const user_gender_enum_1 = require("../../../user/enum/user-gender.enum");
const subscription_platform_enum_1 = require("../../../subscription/enum/subscription-platform.enum");
const user_entity_1 = require("../../../user/entities/user.entity");
const bcrypt_utils_1 = require("../../../../../shared/utils/bcrypt.utils");
const cipher_utils_1 = require("../../../../../shared/utils/cipher.utils");
const toText = (value) => typeof value === 'string' || typeof value === 'number' ? String(value) : '';
const trimToUndefined = ({ value }) => {
    const text = toText(value).trim();
    return text.length > 0 ? text : undefined;
};
const toOptionalNumber = ({ value }) => {
    if (value === undefined || value === null || value === '')
        return undefined;
    return Number(value);
};
class SignUpBusinessAuthRequestDto {
    async toUserEntity() {
        return new user_entity_1.User({
            username: `${this.provider}${this.username}`,
            password: await bcrypt_utils_1.BcryptUtils.encrypt('rightcode1234!'),
            role: role_enum_1.RoleEnum.BUSINESS,
            provider: this.provider,
            tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(this.tel ?? ''),
            name: this.name ?? '',
            gender: this.gender,
        });
    }
}
exports.SignUpBusinessAuthRequestDto = SignUpBusinessAuthRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계정' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: `SNS 구분 (${Object.keys(sns_type_enum_1.SnsTypeEnum)})`,
        enum: sns_type_enum_1.SnsTypeEnum,
    }),
    (0, class_validator_1.IsEnum)(sns_type_enum_1.SnsTypeEnum),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "provider", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'SNS 액세스 토큰. NAVER 는 필수, KAKAO 는 전달 시 검증(KAKAO_TOKEN_REQUIRED=true 이면 필수)하며, 서버가 SNS 서버에 조회하여 계정 소유자를 검증한다. APPLE 은 identityToken(JWT)을 필수로 전달한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "snsAccessToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Apple 로그인 authorizationCode (APPLE 계정만, 선택). 서버가 refresh token 으로 교환·보관하여 회원탈퇴 시 Apple 토큰 revoke 에 사용한다.',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "appleAuthorizationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '성별', enum: user_gender_enum_1.UserGenderEnum }),
    (0, class_validator_1.IsEnum)(user_gender_enum_1.UserGenderEnum),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "gender", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실명', required: false }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '연락처', required: false }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.ValidateIf)((_, value) => value !== undefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d{3}\d{3,4}\d{4}$/),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체명' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 카테고리' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyCategory", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 주소' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyAddress", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 상세 주소', required: false }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyAddressDetail", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '업체 대표자명 (선택). 미입력 시 SNS 실명(name)으로 등록한다.',
        required: false,
    }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyOwnerName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 위도', required: false }),
    (0, class_transformer_1.Transform)(toOptionalNumber),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SignUpBusinessAuthRequestDto.prototype, "companyLatitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 경도', required: false }),
    (0, class_transformer_1.Transform)(toOptionalNumber),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SignUpBusinessAuthRequestDto.prototype, "companyLongitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 전화번호 (숫자만)' }),
    (0, class_transformer_1.Transform)(({ value }) => toText(value).replace(/[^0-9]/g, '')),
    (0, class_validator_1.Matches)(/^\d{8,12}$/, { message: '업체 전화번호를 확인해주세요.' }),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "companyTel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '단체 코드 (선택). 입력 시 구독 결제 없이 사업자 기능을 이용한다.',
        required: false,
    }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "organizationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[구독 결제 선택 시] 결제 플랫폼. 단체 코드가 없으면 구독 결제 정보가 필수이다.',
        enum: subscription_platform_enum_1.SubscriptionPlatformEnum,
        required: false,
    }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(subscription_platform_enum_1.SubscriptionPlatformEnum),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "subscriptionPlatform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[구독 결제 - IOS] 거래 id (PurchaseDetails.purchaseID)',
        required: false,
    }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "subscriptionTransactionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '[구독 결제 - ANDROID] 구매 토큰 (PurchaseDetails.verificationData.serverVerificationData)',
        required: false,
    }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SignUpBusinessAuthRequestDto.prototype, "subscriptionPurchaseToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '업체 사진 (선택, 최대 5장, jpg/jpeg/png)',
        type: 'array',
        items: { type: 'string', format: 'binary' },
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], SignUpBusinessAuthRequestDto.prototype, "image", void 0);
//# sourceMappingURL=sign-up-business-auth-request.dto.js.map