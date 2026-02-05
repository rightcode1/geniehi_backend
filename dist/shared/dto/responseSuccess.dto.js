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
exports.ResponseSuccessDto = exports.Meta = exports.baseResponse = void 0;
const swagger_1 = require("@nestjs/swagger");
class baseResponse {
}
exports.baseResponse = baseResponse;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '상태코드', default: 200 }),
    __metadata("design:type", Number)
], baseResponse.prototype, "statusCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '서버메시지', default: 'success' }),
    __metadata("design:type", String)
], baseResponse.prototype, "message", void 0);
class Meta {
    constructor(props) {
        this.limit = props.limit;
        this.page = props.page;
        this.totalCount = props.totalCount;
        this.totalPage = props.totalPage;
    }
}
exports.Meta = Meta;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '현재 데이터 갯수' }),
    __metadata("design:type", Number)
], Meta.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '현재 페이지' }),
    __metadata("design:type", Number)
], Meta.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '총 데이터 갯수' }),
    __metadata("design:type", Number)
], Meta.prototype, "totalCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '총 페이지 수' }),
    __metadata("design:type", Number)
], Meta.prototype, "totalPage", void 0);
class ResponseSuccessDto extends baseResponse {
    constructor(data) {
        super();
        this.statusCode = 200;
        this.message = data?.message ?? 'success';
        this.meta = data?.meta;
        this.data = data?.data;
    }
}
exports.ResponseSuccessDto = ResponseSuccessDto;
//# sourceMappingURL=responseSuccess.dto.js.map