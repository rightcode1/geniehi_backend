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
exports.CreateOrganizationRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const trim = ({ value }) => typeof value === 'string' ? value.trim() : value;
class CreateOrganizationRequestDto {
}
exports.CreateOrganizationRequestDto = CreateOrganizationRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체명' }),
    (0, class_transformer_1.Transform)(trim),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateOrganizationRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '계약 수 (등록 가능한 최대 사용자 수)' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(1000000),
    __metadata("design:type", Number)
], CreateOrganizationRequestDto.prototype, "contractCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '단체 코드 (공백 없이 2~30자)' }),
    (0, class_transformer_1.Transform)(trim),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\S{2,30}$/, {
        message: '단체 코드는 공백 없이 2~30자로 입력해주세요.',
    }),
    __metadata("design:type", String)
], CreateOrganizationRequestDto.prototype, "code", void 0);
//# sourceMappingURL=create-organization-request.dto.js.map