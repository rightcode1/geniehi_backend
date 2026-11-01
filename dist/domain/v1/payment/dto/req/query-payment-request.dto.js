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
exports.QueryPaymentRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const page_request_dto_1 = require("../../../../../shared/dto/page-request.dto");
const subscription_platform_enum_1 = require("../../../subscription/enum/subscription-platform.enum");
class QueryPaymentRequestDto extends page_request_dto_1.PageRequestDto {
}
exports.QueryPaymentRequestDto = QueryPaymentRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '상태 (paid: 결제 완료, refunded: 환불)',
        enum: ['paid', 'refunded'],
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['paid', 'refunded']),
    __metadata("design:type", String)
], QueryPaymentRequestDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '결제 플랫폼',
        enum: subscription_platform_enum_1.SubscriptionPlatformEnum,
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(subscription_platform_enum_1.SubscriptionPlatformEnum),
    __metadata("design:type", String)
], QueryPaymentRequestDto.prototype, "platform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '검색어 (회원 이름/아이디/전화번호, 업체명)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryPaymentRequestDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '결제일 시작 (YYYY-MM-DD)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryPaymentRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '결제일 끝 (YYYY-MM-DD, 당일 포함)',
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], QueryPaymentRequestDto.prototype, "endDate", void 0);
//# sourceMappingURL=query-payment-request.dto.js.map