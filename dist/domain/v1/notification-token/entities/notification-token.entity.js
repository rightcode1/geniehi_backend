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
exports.NotificationToken = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
const user_entity_1 = require("../../user/entities/user.entity");
let NotificationToken = class NotificationToken extends custom_base_entity_1.CustomBaseEntity {
    constructor(props) {
        super();
        if (props) {
            this.userId = props.userId ?? null;
            this.token = props.token;
            this.lastLatitude = props.lastLatitude ?? null;
            this.lastLongitude = props.lastLongitude ?? null;
            this.lastLocationUpdatedAt = props.lastLocationUpdatedAt ?? null;
        }
    }
    async updateUserId(userId) {
        this.userId = userId;
        await this.save();
    }
    async updateLastLocation(latitude, longitude) {
        this.lastLatitude = latitude;
        this.lastLongitude = longitude;
        this.lastLocationUpdatedAt = new Date();
        await this.save();
    }
};
exports.NotificationToken = NotificationToken;
__decorate([
    (0, typeorm_1.Column)({
        type: Number,
        nullable: true,
        comment: '유저 고유키',
    }),
    __metadata("design:type", Object)
], NotificationToken.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, unique: true, comment: 'FCM 토큰' }),
    __metadata("design:type", String)
], NotificationToken.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        default: true,
        comment: '전체 알림 수신 여부',
    }),
    __metadata("design:type", Boolean)
], NotificationToken.prototype, "allEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        default: true,
        comment: '서비스 알림 수신 여부',
    }),
    __metadata("design:type", Boolean)
], NotificationToken.prototype, "serviceEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'double precision',
        nullable: true,
        comment: '마지막 위치 위도',
    }),
    __metadata("design:type", Object)
], NotificationToken.prototype, "lastLatitude", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'double precision',
        nullable: true,
        comment: '마지막 위치 경도',
    }),
    __metadata("design:type", Object)
], NotificationToken.prototype, "lastLongitude", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'timestamp',
        nullable: true,
        comment: '마지막 위치 갱신 시각',
    }),
    __metadata("design:type", Object)
], NotificationToken.prototype, "lastLocationUpdatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.notificationTokens),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], NotificationToken.prototype, "user", void 0);
exports.NotificationToken = NotificationToken = __decorate([
    (0, typeorm_1.Entity)({
        comment: 'FCM 알림 토큰',
    }),
    __metadata("design:paramtypes", [Object])
], NotificationToken);
//# sourceMappingURL=notification-token.entity.js.map