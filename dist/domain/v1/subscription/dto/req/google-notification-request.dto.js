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
exports.GoogleNotificationRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class GoogleNotificationRequestDto {
}
exports.GoogleNotificationRequestDto = GoogleNotificationRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Pub/Sub 메시지 ({ data: base64, messageId, ... })',
    }),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], GoogleNotificationRequestDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Pub/Sub 구독 이름', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GoogleNotificationRequestDto.prototype, "subscription", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전송 시도 횟수', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GoogleNotificationRequestDto.prototype, "deliveryAttempt", void 0);
//# sourceMappingURL=google-notification-request.dto.js.map