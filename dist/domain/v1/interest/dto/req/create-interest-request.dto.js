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
exports.CreateInterestRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const interest_entity_1 = require("../../entities/interest.entity");
class CreateInterestRequestDto {
    toEntity(userId) {
        const entity = new interest_entity_1.Interest();
        entity.userId = userId ?? null;
        entity.token = this.token;
        entity.category = this.category;
        entity.region = this.region;
        entity.isChoice = this.isChoice;
        return entity;
    }
}
exports.CreateInterestRequestDto = CreateInterestRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '기기/앱 토큰 (비회원 식별 키)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateInterestRequestDto.prototype, "token", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '선택 여부' }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Boolean)
], CreateInterestRequestDto.prototype, "isChoice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '지역' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateInterestRequestDto.prototype, "region", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '카테고리' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateInterestRequestDto.prototype, "category", void 0);
//# sourceMappingURL=create-interest-request.dto.js.map