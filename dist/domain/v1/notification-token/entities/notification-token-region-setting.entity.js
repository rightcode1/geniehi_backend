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
exports.NotificationTokenRegionSetting = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let NotificationTokenRegionSetting = class NotificationTokenRegionSetting extends custom_base_entity_1.CustomBaseEntity {
};
exports.NotificationTokenRegionSetting = NotificationTokenRegionSetting;
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: 'FCM 토큰' }),
    __metadata("design:type", String)
], NotificationTokenRegionSetting.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, comment: '지역' }),
    __metadata("design:type", String)
], NotificationTokenRegionSetting.prototype, "region", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'boolean',
        default: true,
        comment: '해당 지역 알림 수신 여부',
    }),
    __metadata("design:type", Boolean)
], NotificationTokenRegionSetting.prototype, "enabled", void 0);
exports.NotificationTokenRegionSetting = NotificationTokenRegionSetting = __decorate([
    (0, typeorm_1.Entity)({ comment: 'FCM 토큰 지역 알림 설정' }),
    (0, typeorm_1.Index)(['token', 'region'], { unique: true })
], NotificationTokenRegionSetting);
//# sourceMappingURL=notification-token-region-setting.entity.js.map