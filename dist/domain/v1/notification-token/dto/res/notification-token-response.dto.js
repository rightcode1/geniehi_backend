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
exports.NotificationTokenResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class NotificationTokenResponseDto {
}
exports.NotificationTokenResponseDto = NotificationTokenResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 고유키', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], NotificationTokenResponseDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '알림 토큰' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationTokenResponseDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전체 알림 수신 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationTokenResponseDto.prototype, "allEnabled", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '서비스 알림 수신 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationTokenResponseDto.prototype, "serviceEnabled", void 0);
//# sourceMappingURL=notification-token-response.dto.js.map