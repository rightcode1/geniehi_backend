import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { QueryPaymentRequestDto } from './dto/req/query-payment-request.dto';
import { RefundPaymentRequestDto } from './dto/req/refund-payment-request.dto';
import { PaymentService } from './payment.service';

@ApiTags('Payment - 결제 관리 (관리자)')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @ApiOperation({ summary: '[ADMIN] 쿠폰 결제 내역' })
  @AuthRoles(RoleEnum.ADMIN)
  @Get('coupons')
  findCouponPayments(@Query() query: QueryPaymentRequestDto) {
    return this.paymentService.findCouponPayments(query);
  }

  @ApiOperation({
    summary: '[ADMIN] 쿠폰 결제 환불',
    description:
      '사용하지 않은 쿠폰만 환불할 수 있다. 구글 결제는 실제 환불, 애플 결제는 내역만 환불 처리한다.',
  })
  @AuthRoles(RoleEnum.ADMIN)
  @Post('coupons/:id/refund')
  refundCouponPayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RefundPaymentRequestDto,
  ) {
    return this.paymentService.refundCouponPayment(id, dto);
  }

  @ApiOperation({ summary: '[ADMIN] 회비(구독) 결제 내역' })
  @AuthRoles(RoleEnum.ADMIN)
  @Get('subscriptions')
  findSubscriptionPayments(@Query() query: QueryPaymentRequestDto) {
    return this.paymentService.findSubscriptionPayments(query);
  }

  @ApiOperation({
    summary: '[ADMIN] 회비(구독) 결제 환불',
    description:
      '구글 결제는 실제 환불(최신 회차면 구독 즉시 해지), 애플 결제는 내역만 환불 처리한다.',
  })
  @AuthRoles(RoleEnum.ADMIN)
  @Post('subscriptions/:id/refund')
  refundSubscriptionPayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RefundPaymentRequestDto,
  ) {
    return this.paymentService.refundSubscriptionPayment(id, dto);
  }
}
