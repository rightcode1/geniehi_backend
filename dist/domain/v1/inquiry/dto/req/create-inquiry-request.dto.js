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
exports.CreateInquiryRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const inquiry_entity_1 = require("../../entities/inquiry.entity");
class CreateInquiryRequestDto {
    toEntity() {
        const entity = new inquiry_entity_1.Inquiry();
        entity.token = this.token;
        entity.title = this.title;
        entity.content = this.content;
        return entity;
    }
}
exports.CreateInquiryRequestDto = CreateInquiryRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저 토큰' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내용' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 제목' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "replyTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 내용' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "replyContent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변 일자' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateInquiryRequestDto.prototype, "replyDate", void 0);
//# sourceMappingURL=create-inquiry-request.dto.js.map