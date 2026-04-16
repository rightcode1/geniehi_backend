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
exports.QueryAreaRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const page_request_dto_1 = require("../../../../../shared/dto/page-request.dto");
class QueryAreaRequestDto extends page_request_dto_1.PageRequestDto {
}
exports.QueryAreaRequestDto = QueryAreaRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '검색어', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryAreaRequestDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '시', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryAreaRequestDto.prototype, "si", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '구', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryAreaRequestDto.prototype, "gu", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '동', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QueryAreaRequestDto.prototype, "dong", void 0);
//# sourceMappingURL=query-area-request.dto.js.map