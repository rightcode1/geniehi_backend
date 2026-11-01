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
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const role_enum_1 = require("../../../shared/enum/role.enum");
const query_payment_request_dto_1 = require("./dto/req/query-payment-request.dto");
const refund_payment_request_dto_1 = require("./dto/req/refund-payment-request.dto");
const payment_service_1 = require("./payment.service");
let PaymentController = class PaymentController {
    constructor(paymentService) {
        this.paymentService = paymentService;
    }
    findCouponPayments(query) {
        return this.paymentService.findCouponPayments(query);
    }
    refundCouponPayment(id, dto) {
        return this.paymentService.refundCouponPayment(id, dto);
    }
    findSubscriptionPayments(query) {
        return this.paymentService.findSubscriptionPayments(query);
    }
    refundSubscriptionPayment(id, dto) {
        return this.paymentService.refundSubscriptionPayment(id, dto);
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 쿠폰 결제 내역' }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)('coupons'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_payment_request_dto_1.QueryPaymentRequestDto]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "findCouponPayments", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 쿠폰 결제 환불',
        description: '사용하지 않은 쿠폰만 환불할 수 있다. 구글 결제는 실제 환불, 애플 결제는 내역만 환불 처리한다.',
    }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)('coupons/:id/refund'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, refund_payment_request_dto_1.RefundPaymentRequestDto]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "refundCouponPayment", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '[ADMIN] 회비(구독) 결제 내역' }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Get)('subscriptions'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_payment_request_dto_1.QueryPaymentRequestDto]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "findSubscriptionPayments", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN] 회비(구독) 결제 환불',
        description: '구글 결제는 실제 환불(최신 회차면 구독 즉시 해지), 애플 결제는 내역만 환불 처리한다.',
    }),
    (0, auth_decorator_1.AuthRoles)(role_enum_1.RoleEnum.ADMIN),
    (0, common_1.Post)('subscriptions/:id/refund'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, refund_payment_request_dto_1.RefundPaymentRequestDto]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "refundSubscriptionPayment", null);
exports.PaymentController = PaymentController = __decorate([
    (0, swagger_1.ApiTags)('Payment - 결제 관리 (관리자)'),
    (0, common_1.Controller)('payment'),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map