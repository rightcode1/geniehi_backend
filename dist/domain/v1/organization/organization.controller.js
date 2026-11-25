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
exports.OrganizationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const organization_service_1 = require("./organization.service");
const create_organization_request_dto_1 = require("./dto/req/create-organization-request.dto");
const update_organization_request_dto_1 = require("./dto/req/update-organization-request.dto");
const query_organization_request_dto_1 = require("./dto/req/query-organization-request.dto");
const query_organization_ad_history_request_dto_1 = require("./dto/req/query-organization-ad-history-request.dto");
const organization_code_request_dto_1 = require("./dto/req/organization-code-request.dto");
const create_organization_coupon_request_dto_1 = require("./dto/req/create-organization-coupon-request.dto");
const query_organization_coupon_request_dto_1 = require("./dto/req/query-organization-coupon-request.dto");
const organization_response_dto_1 = require("./dto/res/organization-response.dto");
let OrganizationController = class OrganizationController {
    constructor(organizationService) {
        this.organizationService = organizationService;
    }
    verifyCode(requestDto) {
        return this.organizationService.verifyCode(requestDto.code);
    }
    join(request, requestDto) {
        return this.organizationService.join(request.user, requestDto.code);
    }
    findMyCoupons(request) {
        return this.organizationService.findMyCoupons(request.user);
    }
    create(requestDto) {
        return this.organizationService.create(requestDto);
    }
    findAll(queries) {
        return this.organizationService.findAll(queries);
    }
    findOne(id) {
        return this.organizationService.findOne(id);
    }
    update(id, requestDto) {
        return this.organizationService.update(id, requestDto);
    }
    findMembers(id) {
        return this.organizationService.findMembers(id);
    }
    findAdHistories(id, queries) {
        return this.organizationService.findAdHistories(id, queries);
    }
    findCoupons(id, queries) {
        return this.organizationService.findCoupons(id, queries);
    }
    createCoupon(id, requestDto) {
        return this.organizationService.createCoupon(id, requestDto);
    }
    findCouponUses(id, couponId, queries) {
        return this.organizationService.findCouponUses(id, couponId, queries);
    }
    removeCoupon(id, couponId) {
        return this.organizationService.removeCoupon(id, couponId);
    }
};
exports.OrganizationController = OrganizationController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 단체 코드 확인',
        description: '회원가입 시 입력한 단체 코드가 존재하고 등록 가능한지(계약 수 미만인지) 확인한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCodeResponseDto),
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60000 } }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('verify-code'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [organization_code_request_dto_1.OrganizationCodeRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "verifyCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[BUSINESS] 단체 코드 등록',
        description: '로그인한 사업자 회원이 단체 코드를 등록한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCodeResponseDto),
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60000 } }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, organization_code_request_dto_1.OrganizationCodeRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "join", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[BUSINESS] 내 단체 쿠폰 목록',
        description: '소속 단체의 쿠폰 중 기간 내이고 아직 사용하지 않은 쿠폰을 조회한다. (손님 불러오기에서 사용)',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCouponResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.BUSINESS),
    (0, common_1.Get)('coupons/me'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findMyCoupons", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 단체 생성' }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(organization_response_dto_1.OrganizationResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_organization_request_dto_1.CreateOrganizationRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 단체 목록',
        description: '단체명, 계약 수, 사용 수(단체 코드를 등록한 유저 수)를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_organization_request_dto_1.QueryOrganizationRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 단체 상세' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 단체 수정' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_organization_request_dto_1.UpdateOrganizationRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 단체 회원 목록',
        description: '해당 단체 코드를 등록한 회원과 회원별 업체를 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationMemberResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id/members'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findMembers", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 단체 손님 불러오기 내역',
        description: '해당 단체 코드를 등록한 유저들의 손님 불러오기 발송 내역을 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationAdHistoryResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id/ad-histories'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, query_organization_ad_history_request_dto_1.QueryOrganizationAdHistoryRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findAdHistories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 단체 쿠폰 목록' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCouponResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id/coupons'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, query_organization_coupon_request_dto_1.QueryOrganizationCouponRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findCoupons", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 단체 쿠폰 등록',
        description: '단체 코드를 등록한 회원은 기간 내 손님 불러오기에서 인당 사용 개수만큼 사용할 수 있다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(organization_response_dto_1.OrganizationCouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)(':id/coupons'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_organization_coupon_request_dto_1.CreateOrganizationCouponRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "createCoupon", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 단체 쿠폰 사용 현황',
        description: '쿠폰을 사용한 회원과 손님 불러오기 발송 내용을 조회한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCouponUseResponseDto, true),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)(':id/coupons/:couponId/uses'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('couponId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, query_organization_coupon_request_dto_1.QueryOrganizationCouponUseRequestDto]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "findCouponUses", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 단체 쿠폰 삭제' }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(organization_response_dto_1.OrganizationCouponResponseDto),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Delete)(':id/coupons/:couponId'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('couponId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], OrganizationController.prototype, "removeCoupon", null);
exports.OrganizationController = OrganizationController = __decorate([
    (0, swagger_1.ApiTags)('Organization - 단체'),
    (0, common_1.Controller)('organization'),
    __metadata("design:paramtypes", [organization_service_1.OrganizationService])
], OrganizationController);
//# sourceMappingURL=organization.controller.js.map