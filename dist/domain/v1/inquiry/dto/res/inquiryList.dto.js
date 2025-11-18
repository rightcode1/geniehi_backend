"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InquiryListDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const dayjs = __importStar(require("dayjs"));
const inquiryImageList_dto_1 = require("../../../inquiryImage/dto/inquiryImageList.dto");
const inquiry_user_dto_1 = require("./inquiry.user.dto");
class InquiryListDto {
    constructor(inquiry) {
        this.id = inquiry.id;
        this.title = inquiry.title;
        this.content = inquiry.content;
        this.replyTitle = inquiry.replyTitle;
        this.replyContent = inquiry.replyContent;
        this.replyDate = inquiry.replyDate;
        this.memo = inquiry.memo;
        this.createdAt = dayjs(inquiry.createdAt).format('YYYY-MM-DD HH:mm');
        this.images = inquiry.images.map((i) => new inquiryImageList_dto_1.InquiryImageListDto(i));
        this.user = new inquiry_user_dto_1.InquiryUserDto(inquiry.user);
    }
}
exports.InquiryListDto = InquiryListDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    __metadata("design:type", Number)
], InquiryListDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내용' }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변제목', required: false }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "replyTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변내용', required: false }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "replyContent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변일자', required: false }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "replyDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '메모', required: false }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "memo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '생성일' }),
    __metadata("design:type", String)
], InquiryListDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '상세 이미지', type: [inquiryImageList_dto_1.InquiryImageListDto] }),
    __metadata("design:type", Array)
], InquiryListDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저', type: inquiry_user_dto_1.InquiryUserDto }),
    __metadata("design:type", inquiry_user_dto_1.InquiryUserDto)
], InquiryListDto.prototype, "user", void 0);
//# sourceMappingURL=inquiryList.dto.js.map