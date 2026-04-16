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
exports.SendPushResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class SendPushResponseDto {
}
exports.SendPushResponseDto = SendPushResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '대상 유저 수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], SendPushResponseDto.prototype, "targetCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '성공 전송 수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], SendPushResponseDto.prototype, "successCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실패 전송 수' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], SendPushResponseDto.prototype, "failureCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '실패 코드 목록', required: false }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Array)
], SendPushResponseDto.prototype, "errorCodes", void 0);
//# sourceMappingURL=send-push-response.dto.js.map