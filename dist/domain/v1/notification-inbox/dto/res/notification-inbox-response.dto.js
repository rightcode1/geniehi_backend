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
exports.NotificationInboxUnreadCountResponseDto = exports.NotificationInboxResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class NotificationInboxResponseDto {
}
exports.NotificationInboxResponseDto = NotificationInboxResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유 ID' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], NotificationInboxResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'admin | discount | inquiry' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationInboxResponseDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationInboxResponseDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내용' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], NotificationInboxResponseDto.prototype, "body", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '푸시 data (화면 이동용)', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], NotificationInboxResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '읽음 여부' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], NotificationInboxResponseDto.prototype, "read", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '수신일' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], NotificationInboxResponseDto.prototype, "createdAt", void 0);
class NotificationInboxUnreadCountResponseDto {
}
exports.NotificationInboxUnreadCountResponseDto = NotificationInboxUnreadCountResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '읽지 않은 알림 수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], NotificationInboxUnreadCountResponseDto.prototype, "count", void 0);
//# sourceMappingURL=notification-inbox-response.dto.js.map