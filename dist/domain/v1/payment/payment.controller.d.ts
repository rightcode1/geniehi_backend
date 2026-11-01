import { QueryPaymentRequestDto } from './dto/req/query-payment-request.dto';
import { RefundPaymentRequestDto } from './dto/req/refund-payment-request.dto';
import { PaymentService } from './payment.service';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    findCouponPayments(query: QueryPaymentRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        id: number;
        createdAt: Date;
        paidAt: Date;
        user: {
            id: number;
            username: string;
            name: string;
            tel: string;
        } | null;
        company: {
            id: number;
            name: string;
        } | null;
        name: string;
        productId: string | null | undefined;
        distanceKm: number | null | undefined;
        isNationwide: boolean;
        amount: number | null | undefined;
        platform: string | null | undefined;
        environment: string | null | undefined;
        transactionId: string | null | undefined;
        endAt: Date;
        usedAt: Date | null | undefined;
        refundedAt: Date | null | undefined;
        refundReason: string | null | undefined;
        status: string;
    }[]>>;
    refundCouponPayment(id: number, dto: RefundPaymentRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        notice: string | undefined;
        id: number;
        createdAt: Date;
        paidAt: Date;
        user: {
            id: number;
            username: string;
            name: string;
            tel: string;
        } | null;
        company: {
            id: number;
            name: string;
        } | null;
        name: string;
        productId: string | null | undefined;
        distanceKm: number | null | undefined;
        isNationwide: boolean;
        amount: number | null | undefined;
        platform: string | null | undefined;
        environment: string | null | undefined;
        transactionId: string | null | undefined;
        endAt: Date;
        usedAt: Date | null | undefined;
        refundedAt: Date | null | undefined;
        refundReason: string | null | undefined;
        status: string;
    }>>;
    findSubscriptionPayments(query: QueryPaymentRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        id: number;
        createdAt: Date;
        paidAt: Date;
        user: {
            id: number;
            username: string;
            name: string;
            tel: string;
        } | null;
        subscriptionId: number;
        subscriptionStatus: import("../subscription/enum/subscription-status.enum").SubscriptionStatusEnum;
        productId: string;
        amount: number;
        platform: import("../subscription/enum/subscription-platform.enum").SubscriptionPlatformEnum;
        environment: string | null | undefined;
        transactionId: string;
        periodEndAt: Date | null | undefined;
        refundedAt: Date | null | undefined;
        refundReason: string | null | undefined;
        status: string;
    }[]>>;
    refundSubscriptionPayment(id: number, dto: RefundPaymentRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        notice: string;
        id: number;
        createdAt: Date;
        paidAt: Date;
        user: {
            id: number;
            username: string;
            name: string;
            tel: string;
        } | null;
        subscriptionId: number;
        subscriptionStatus: import("../subscription/enum/subscription-status.enum").SubscriptionStatusEnum;
        productId: string;
        amount: number;
        platform: import("../subscription/enum/subscription-platform.enum").SubscriptionPlatformEnum;
        environment: string | null | undefined;
        transactionId: string;
        periodEndAt: Date | null | undefined;
        refundedAt: Date | null | undefined;
        refundReason: string | null | undefined;
        status: string;
    }>>;
}
