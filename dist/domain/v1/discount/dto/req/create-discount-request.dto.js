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
exports.CreateDiscountRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const discount_entity_1 = require("../../entities/discount.entity");
class CreateDiscountRequestDto {
    toEntity() {
        const entity = new discount_entity_1.Discount();
        entity.companyId = this.companyId;
        entity.category1 = this.category1;
        entity.category2 = this.category2;
        entity.name = this.name;
        entity.description = this.description;
        entity.price = this.price;
        entity.discountPrice = this.discountPrice;
        entity.url = this.url;
        return entity;
    }
}
exports.CreateDiscountRequestDto = CreateDiscountRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '업체 고유키' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateDiscountRequestDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '1차 카테고리 리스트' }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Array)
], CreateDiscountRequestDto.prototype, "category1", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '2차 카테고리 리스트' }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Array)
], CreateDiscountRequestDto.prototype, "category2", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인명' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateDiscountRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인 설명' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateDiscountRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '정가' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateDiscountRequestDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '할인가' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateDiscountRequestDto.prototype, "discountPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL' }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateDiscountRequestDto.prototype, "url", void 0);
//# sourceMappingURL=create-discount-request.dto.js.map