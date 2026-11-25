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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const coupon_service_1 = require("./coupon.service");
const create_coupon_request_dto_1 = require("./dto/req/create-coupon-request.dto");
const create_bulk_coupon_request_dto_1 = require("./dto/req/create-bulk-coupon-request.dto");
const query_coupon_request_dto_1 = require("./dto/req/query-coupon-request.dto");
const purchase_coupon_request_dto_1 = require("./dto/req/purchase-coupon-request.dto");
const coupon_response_dto_1 = require("./dto/res/coupon-response.dto");
let CouponController = class CouponController {
    constructor(couponService) {
        this.couponService = couponService;
    }
    userIdOf(request) {
        const userId = request.user?.sub;
        if (!userId)
            throw new common_1.BadRequestException('userId가 없습니다.');
        return userId;
    }
    create(dto) {
        return this.couponService.create(dto);
    }
    createBulk(dto) {
        return this.couponService.createBulk(dto);
    }
    purchase(request, dto) {
        return this.couponService.purchase(this.userIdOf(request), dto);
    }
    findMine(request, query) {
        return this.couponService.findMine(this.userIdOf(request), query);
    }
    findAll(query) {
        return this.couponService.findAll(query);
    }
    findOne(id) {
        return this.couponService.findOne(+id);
    }
    use(id, companyId) {
        return this.couponService.use(+id, companyId ? Number(companyId) : undefined);
    }
    remove(id) {
        return this.couponService.remove(+id);
    }
};
exports.CouponController = CouponController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 쿠폰 생성' }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(coupon_response_dto_1.CouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_coupon_request_dto_1.CreateCouponRequestDto]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 쿠폰 일괄 생성',
        description: '같은 쿠폰을 여러 업체에 한 번에 발급한다. (업체마다 1장)',
    }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)('bulk'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_bulk_coupon_request_dto_1.CreateBulkCouponRequestDto]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "createBulk", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[BUSINESS] 반경 쿠폰 구매',
        description: '인앱 결제 완료 후 호출한다. 내 업체에 반경 쿠폰을 발급한다. (유효기간 1년)',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(coupon_response_dto_1.CouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Post)('purchase'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, purchase_coupon_request_dto_1.PurchaseCouponRequestDto]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "purchase", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[BUSINESS] 내 업체 쿠폰 목록' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(coupon_response_dto_1.CouponResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, query_coupon_request_dto_1.QueryCouponRequestDto]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "findMine", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 쿠폰 목록 조회' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(coupon_response_dto_1.CouponResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_coupon_request_dto_1.QueryCouponRequestDto]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 쿠폰 단건 조회' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(coupon_response_dto_1.CouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 쿠폰 사용 처리',
        description: '광고 발송 시 사용 처리는 서버가 직접 한다. 관리자 수동 처리용.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(coupon_response_dto_1.CouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)(':id/use'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "use", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 쿠폰 삭제' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(coupon_response_dto_1.CouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CouponController.prototype, "remove", null);
exports.CouponController = CouponController = __decorate([
    (0, swagger_1.ApiTags)('Coupon - 광고 쿠폰'),
    (0, common_1.Controller)('coupon'),
    __metadata("design:paramtypes", [coupon_service_1.CouponService])
], CouponController);
//# sourceMappingURL=coupon.controller.js.map