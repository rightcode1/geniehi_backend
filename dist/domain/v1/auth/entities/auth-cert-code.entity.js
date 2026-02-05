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
exports.AuthCertCode = void 0;
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const typeorm_1 = require("typeorm");
const auth_cert_code_enum_1 = require("../enum/auth-cert-code.enum");
let AuthCertCode = class AuthCertCode extends custom_base_entity_1.CustomBaseEntity {
    constructor(val) {
        super();
        if (val) {
            this.code = val.code;
            this.type = val.type;
            this.tel = val.tel;
            this.expireAt = val.expireAt;
        }
    }
    certComplete() {
        this.used = true;
        return this;
    }
};
exports.AuthCertCode = AuthCertCode;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '전송된 휴대번호',
    }),
    __metadata("design:type", String)
], AuthCertCode.prototype, "tel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '인증 코드',
    }),
    __metadata("design:type", String)
], AuthCertCode.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '인증 코드 타입',
        enum: [auth_cert_code_enum_1.AuthCertCodeEnum],
    }),
    __metadata("design:type", String)
], AuthCertCode.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '인증 코드 만료 시간 (3분)',
    }),
    __metadata("design:type", Date)
], AuthCertCode.prototype, "expireAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: false,
        comment: '인증 코드 사용 여부',
    }),
    __metadata("design:type", Boolean)
], AuthCertCode.prototype, "used", void 0);
exports.AuthCertCode = AuthCertCode = __decorate([
    (0, typeorm_1.Entity)(),
    __metadata("design:paramtypes", [Object])
], AuthCertCode);
//# sourceMappingURL=auth-cert-code.entity.js.map