import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { SubscriptionService } from './subscription.service';
import { VerifySubscriptionRequestDto } from './dto/req/verify-subscription-request.dto';
import { SubscriptionResponseDto } from './dto/res/subscription-response.dto';
import { AppleNotificationRequestDto } from './dto/req/apple-notification-request.dto';
import { GoogleNotificationRequestDto } from './dto/req/google-notification-request.dto';

@ApiTags('Subscription - 인앱 정기 구독')
@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @ApiOperation({
    summary: '[BUSINESS] 내 구독 조회',
    description:
      '로그인한 업체 회원의 구독 상태를 조회한다. isActive 가 true 이면 구독 혜택을 이용할 수 있다.',
  })
  @CustomApiOkResponse(SubscriptionResponseDto)
  @AuthRoles(RoleEnum.BUSINESS)
  @Get('me')
  findMine(@Req() request: CustomRequest) {
    return this.subscriptionService.findMine(request.user);
  }

  @ApiOperation({
    summary: '[BUSINESS] 인앱 구독 결제 검증',
    description:
      '앱에서 결제(또는 복원)한 구독을 애플/구글 서버에서 검증하고 로그인한 유저에게 연결한다.\n\n앱은 이 요청이 성공한 뒤 completePurchase 를 호출해야 한다.',
  })
  @CustomApiOkResponse(SubscriptionResponseDto)
  @AuthRoles(RoleEnum.BUSINESS)
  @HttpCode(HttpStatus.OK)
  @Post('verify')
  verify(
    @Req() request: CustomRequest,
    @Body() requestDto: VerifySubscriptionRequestDto,
  ) {
    return this.subscriptionService.verify(request.user, requestDto);
  }

  @ApiOperation({
    summary: '[NONE] App Store Server Notifications V2 수신',
    description:
      'App Store Connect 에 등록하는 서버 알림 URL. 갱신/해지/환불 등을 반영한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @HttpCode(HttpStatus.OK)
  @Post('notifications/apple')
  appleNotification(@Body() requestDto: AppleNotificationRequestDto) {
    return this.subscriptionService.handleAppleNotification(
      requestDto.signedPayload,
    );
  }

  @ApiOperation({
    summary: '[NONE] Google Play 실시간 개발자 알림 수신 (Pub/Sub 푸시)',
    description:
      'Pub/Sub 푸시 구독의 엔드포인트로 등록한다. URL 에 ?token=GOOGLE_RTDN_TOKEN 을 붙여야 한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @HttpCode(HttpStatus.OK)
  @Post('notifications/google')
  googleNotification(
    @Body() requestDto: GoogleNotificationRequestDto,
    @Query('token') token?: string,
  ) {
    return this.subscriptionService.handleGoogleNotification(requestDto, token);
  }
}
