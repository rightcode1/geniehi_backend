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
exports.InquiryResponseDto = void 0;
const base_response_dto_1 = require("../../../../../shared/dto/base-response.dto");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
class InquiryResponseDto extends base_response_dto_1.BaseResponseDto {
}
exports.InquiryResponseDto = InquiryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], InquiryResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 토큰' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내용' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 제목' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "replyTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 내용' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "replyContent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 일자' }),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], InquiryResponseDto.prototype, "replyDate", void 0);
//# sourceMappingURL=inquiry-response.dto.js.map