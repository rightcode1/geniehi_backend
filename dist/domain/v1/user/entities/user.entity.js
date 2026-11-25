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
exports.User = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const role_enum_1 = require("../../../../shared/enum/role.enum");
const notification_token_entity_1 = require("../../notification-token/entities/notification-token.entity");
const bcrypt_utils_1 = require("../../../../shared/utils/bcrypt.utils");
const cipher_utils_1 = require("../../../../shared/utils/cipher.utils");
const sns_type_enum_1 = require("../../../../shared/enum/sns-type.enum");
const user_gender_enum_1 = require("../enum/user-gender.enum");
const company_entity_1 = require("../../company/entities/company.entity");
const interest_entity_1 = require("../../interest/entities/interest.entity");
const organization_entity_1 = require("../../organization/entities/organization.entity");
let User = class User extends custom_base_entity_1.CustomBaseEntity {
    constructor(props) {
        super();
        if (props) {
            this.username = props.username;
            this.password = props.password;
            this.role = props.role;
            this.tel = props.tel;
            this.provider = props.provider;
            this.name = props.name;
            this.gender = props.gender;
            this.affiliationName = props.affiliationName ?? null;
        }
    }
    async adminUpdate(requestDto) {
        this.username = requestDto.username ?? this.username;
        if (requestDto.password) {
            this.password = await bcrypt_utils_1.BcryptUtils.encrypt(requestDto.password);
        }
        this.name = requestDto.name ?? this.name;
        if (requestDto.tel) {
            this.tel = await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel);
        }
        this.isActive = requestDto.isActive ?? this.isActive;
        await this.save();
    }
};
exports.User = User;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '계정',
    }),
    __metadata("design:type", String)
], User.prototype, "username", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '패스워드',
    }),
    __metadata("design:type", String)
], User.prototype, "password", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        nullable: false,
        enum: role_enum_1.RoleEnum,
        comment: '권한',
    }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        nullable: false,
        enum: sns_type_enum_1.SnsTypeEnum,
        comment: 'SNS 타입',
    }),
    __metadata("design:type", String)
], User.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '연락처',
    }),
    __metadata("design:type", String)
], User.prototype, "tel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '이름',
    }),
    __metadata("design:type", String)
], User.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        nullable: false,
        enum: user_gender_enum_1.UserGenderEnum,
        comment: '성별',
    }),
    __metadata("design:type", String)
], User.prototype, "gender", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        nullable: true,
        comment: '소속단체명',
    }),
    __metadata("design:type", Object)
], User.prototype, "affiliationName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        nullable: true,
        select: false,
        comment: 'Apple refresh token (암호화, 탈퇴 시 revoke 용)',
    }),
    __metadata("design:type", Object)
], User.prototype, "appleRefreshToken", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, default: true, comment: '앱 푸시 여부' }),
    __metadata("design:type", Boolean)
], User.prototype, "isPush", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: true,
        type: 'boolean',
        comment: '활성화 여부',
    }),
    __metadata("design:type", Boolean)
], User.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        default: false,
        type: 'boolean',
        comment: '블랙 여부',
    }),
    __metadata("design:type", Boolean)
], User.prototype, "isBlacked", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'int',
        nullable: true,
        comment: '소속 단체 id (단체 코드 등록)',
    }),
    __metadata("design:type", Object)
], User.prototype, "organizationId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamptz',
        nullable: true,
        comment: '단체 코드 등록 일시',
    }),
    __metadata("design:type", Object)
], User.prototype, "organizationJoinedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => organization_entity_1.Organization, (organization) => organization.users, {
        onDelete: 'SET NULL',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'organizationId' }),
    __metadata("design:type", Object)
], User.prototype, "organization", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => notification_token_entity_1.NotificationToken, (notificationToken) => notificationToken.user, { cascade: true }),
    __metadata("design:type", Array)
], User.prototype, "notificationTokens", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => company_entity_1.Company, (company) => company.user, { cascade: true }),
    __metadata("design:type", Array)
], User.prototype, "companies", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interest_entity_1.Interest, (interest) => interest.user, { cascade: true }),
    __metadata("design:type", Array)
], User.prototype, "interests", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)({
        comment: '유저',
    }),
    __metadata("design:paramtypes", [Object])
], User);
//# sourceMappingURL=user.entity.js.map