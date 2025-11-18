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
exports.InquiryUserDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class InquiryUserDto {
    constructor(user) {
        this.id = user.id;
        this.loginId = user.loginId;
        this.tel = user.tel;
        this.name = user.name;
        this.role = user.role;
        this.active = user.active;
    }
}
exports.InquiryUserDto = InquiryUserDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    __metadata("design:type", Number)
], InquiryUserDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '로그인 아이디' }),
    __metadata("design:type", String)
], InquiryUserDto.prototype, "loginId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '전화번호' }),
    __metadata("design:type", String)
], InquiryUserDto.prototype, "tel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '이름' }),
    __metadata("design:type", String)
], InquiryUserDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '권한' }),
    __metadata("design:type", String)
], InquiryUserDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '활성화여부' }),
    __metadata("design:type", Boolean)
], InquiryUserDto.prototype, "active", void 0);
//# sourceMappingURL=inquiry.user.dto.js.map