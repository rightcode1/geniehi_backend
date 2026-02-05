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
exports.BaseResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const local_time_transform_decorator_1 = require("../decorator/local-time-transform.decorator");
const class_transformer_1 = require("class-transformer");
class BaseResponseDto {
}
exports.BaseResponseDto = BaseResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '생성일' }),
    (0, local_time_transform_decorator_1.LocalTimeTransform)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], BaseResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '수정일' }),
    (0, local_time_transform_decorator_1.LocalTimeTransform)(),
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], BaseResponseDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=base-response.dto.js.map