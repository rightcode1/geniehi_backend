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
exports.NotificationInbox = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let NotificationInbox = class NotificationInbox extends custom_base_entity_1.CustomBaseEntity {
};
exports.NotificationInbox = NotificationInbox;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', comment: 'FCM 토큰' }),
    __metadata("design:type", String)
], NotificationInbox.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ type: 'int', nullable: true, comment: '발송 시점의 유저 고유키' }),
    __metadata("design:type", Object)
], NotificationInbox.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
        comment: 'admin | discount | inquiry',
    }),
    __metadata("design:type", String)
], NotificationInbox.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, default: '', comment: '제목' }),
    __metadata("design:type", String)
], NotificationInbox.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, default: '', comment: '내용' }),
    __metadata("design:type", String)
], NotificationInbox.prototype, "body", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true, comment: '푸시 data (화면 이동용)' }),
    __metadata("design:type", Object)
], NotificationInbox.prototype, "data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true, comment: '읽은 시각' }),
    __metadata("design:type", Object)
], NotificationInbox.prototype, "readAt", void 0);
exports.NotificationInbox = NotificationInbox = __decorate([
    (0, typeorm_1.Entity)({ comment: '알림함 (기기별 수신 알림)' }),
    (0, typeorm_1.Index)(['token', 'id'])
], NotificationInbox);
//# sourceMappingURL=notification-inbox.entity.js.map