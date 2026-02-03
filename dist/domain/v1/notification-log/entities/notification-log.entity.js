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
exports.NotificationLog = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let NotificationLog = class NotificationLog extends custom_base_entity_1.CustomBaseEntity {
};
exports.NotificationLog = NotificationLog;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, comment: '메시지' }),
    __metadata("design:type", String)
], NotificationLog.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0, comment: '대상 토큰 수' }),
    __metadata("design:type", Number)
], NotificationLog.prototype, "targetCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0, comment: '성공 전송 수' }),
    __metadata("design:type", Number)
], NotificationLog.prototype, "successCount", void 0);
exports.NotificationLog = NotificationLog = __decorate([
    (0, typeorm_1.Entity)({ comment: '푸시 알림 전송 로그' })
], NotificationLog);
//# sourceMappingURL=notification-log.entity.js.map