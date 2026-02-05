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
exports.NotificationSettingsResponseDto = exports.NotificationRegionSettingResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class NotificationRegionSettingResponseDto {
}
exports.NotificationRegionSettingResponseDto = NotificationRegionSettingResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지역' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationRegionSettingResponseDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '해당 지역 알림 수신 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationRegionSettingResponseDto.prototype, "enabled", void 0);
class NotificationSettingsResponseDto {
}
exports.NotificationSettingsResponseDto = NotificationSettingsResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '알림 토큰' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationSettingsResponseDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전체 알림 수신 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationSettingsResponseDto.prototype, "allEnabled", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '서비스 알림 수신 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationSettingsResponseDto.prototype, "serviceEnabled", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '지역별 알림 설정',
        type: [NotificationRegionSettingResponseDto],
    }),
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => NotificationRegionSettingResponseDto),
    __metadata("design:type", Array)
], NotificationSettingsResponseDto.prototype, "regions", void 0);
//# sourceMappingURL=notification-settings-response.dto.js.map