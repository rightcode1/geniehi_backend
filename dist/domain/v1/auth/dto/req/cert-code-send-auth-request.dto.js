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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertCodeSendAuthRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const auth_cert_code_enum_1 = require("../../enum/auth-cert-code.enum");
const class_validator_1 = require("class-validator");
const auth_cert_code_entity_1 = require("../../entities/auth-cert-code.entity");
const dayjs_1 = __importDefault(require("dayjs"));
const cipher_utils_1 = require("../../../../../shared/utils/cipher.utils");
class CertCodeSendAuthRequestDto {
    async toEntity(val) {
        return new auth_cert_code_entity_1.AuthCertCode({
            code: val.code,
            tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(this.tel),
            type: this.type,
            expireAt: (0, dayjs_1.default)().add(3, 'minute').toDate(),
        });
    }
}
exports.CertCodeSendAuthRequestDto = CertCodeSendAuthRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '타겟 휴대번호' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CertCodeSendAuthRequestDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: `인증타입 (${Object.keys(auth_cert_code_enum_1.AuthCertCodeEnum)})`,
    }),
    (0, class_validator_1.IsEnum)(auth_cert_code_enum_1.AuthCertCodeEnum),
    __metadata("design:type", String)
], CertCodeSendAuthRequestDto.prototype, "type", void 0);
//# sourceMappingURL=cert-code-send-auth-request.dto.js.map