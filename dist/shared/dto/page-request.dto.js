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
exports.PageRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class PageRequestDto {
    getSkip() {
        if (!this.page || !this.limit)
            return undefined;
        return (this.page - 1) * this.limit;
    }
    getLimit() {
        if (!this.page || !this.limit)
            return undefined;
        return this.limit;
    }
    getPagingProps() {
        return {
            take: this.getLimit(),
            skip: this.getSkip(),
        };
    }
    getMeta(totalCount) {
        return {
            page: this.page ?? 1,
            limit: this.limit ?? totalCount,
            totalPage: Math.ceil(totalCount / this.limit) || 1,
            totalCount,
        };
    }
}
exports.PageRequestDto = PageRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '페이지', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Transform)((params) => Number(params.value)),
    __metadata("design:type", Number)
], PageRequestDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '조회 개수', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Transform)((params) => Number(params.value)),
    __metadata("design:type", Number)
], PageRequestDto.prototype, "limit", void 0);
//# sourceMappingURL=page-request.dto.js.map