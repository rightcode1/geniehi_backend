import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { NotificationTokenService } from './notification-token.service';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { AuthPublic, AuthRoles } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { UpdateNotificationSettingsRequestDto } from './dto/req/update-notification-settings-request.dto';
import { UpdateNotificationRegionSettingsRequestDto } from './dto/req/update-notification-region-settings-request.dto';
import { NotificationSettingsResponseDto } from './dto/res/notification-settings-response.dto';
import { SendPushRequestDto } from './dto/req/send-push-request.dto';
import { SendPushResponseDto } from './dto/res/send-push-response.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { RegionAdRequestDto } from './dto/req/region-ad-request.dto';
import { RegionAdPreviewResponseDto } from './dto/res/region-ad-preview-response.dto';
import { UpdateNotificationTokenLocationRequestDto } from './dto/req/update-notification-token-location-request.dto';

@ApiTags('NotificationToken - FCM 알림 토큰')
@Controller('notification-token')
export class NotificationTokenController {
  constructor(
    private readonly notificationTokenService: NotificationTokenService,
  ) {}

  @ApiOperation({
    summary: '[NONE] 알림 토큰 등록',
    description:
      '알림 토큰을 등록한다.\n\n비로그인 유저도 등록 가능하며, 앱 실행 즉시 호출하여 해당 기기에 대한 알림 토큰을 등록한다.\n\n로그인 시에도 호출한다. 이 경우, 기존에 등록된 토큰이 있을 경우 기존 토큰에 userId 를 업데이트한다.\n\n만일, 로그아웃을 수행할 경우, DELETE API 를 통해 토큰을 직접 제거해주어야한다.\n\n회원탈퇴의 경우, 서버에서 해당하는 유저의 토큰을 데이터베이스에서 물리적으로 삭제한다.',
  })
  @CustomApiCreatedResponse(NotificationTokenResponseDto)
  @AuthPublic()
  @Post()
  create(
    @Req() request: CustomRequest,
    @Body() requestDto: CreateNotificationTokenRequestDto,
  ) {
    return this.notificationTokenService.create(requestDto, request.user);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 토큰 조회',
    description:
      '토큰을 조회한다. 로그인된 유저만 조회할 수 있다.\n\n다중 기기에 로그인되어있을 경우가 존재하므로 토큰 조회 시 배열로 반환한다.',
  })
  @CustomApiOkResponse(NotificationTokenResponseDto, true)
  @Get()
  findAll(@Req() request: CustomRequest) {
    return this.notificationTokenService.findAll(request.user);
  }

  @ApiOperation({
    summary: '[NONE] 토큰 제거',
    description:
      '토큰을 제거한다.\n\n쿼리파라미터로 토큰을 전달받아 해당하는 토큰을 제거한다.',
  })
  @CustomApiOkResponse(NotificationTokenResponseDto)
  @Delete('')
  remove(@Query('token') token: string) {
    return this.notificationTokenService.remove(token);
  }

  @ApiOperation({
    summary: '[NONE] 알림 설정 조회',
    description:
      '토큰 기준 알림 설정을 조회한다.\n\n전체/서비스 알림 상태와 지역별 알림 설정을 반환한다.',
  })
  @CustomApiOkResponse(NotificationSettingsResponseDto)
  @AuthPublic()
  @Get('settings')
  getSettings(@Query('token') token: string) {
    return this.notificationTokenService.getSettings(token);
  }

  @ApiOperation({
    summary: '[NONE] 알림 설정 업데이트',
    description: '토큰 기준 전체/서비스 알림 설정을 업데이트한다.',
  })
  @CustomApiOkResponse(NotificationSettingsResponseDto)
  @AuthPublic()
  @Patch('settings')
  updateSettings(@Body() requestDto: UpdateNotificationSettingsRequestDto) {
    return this.notificationTokenService.updateSettings(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 지역별 알림 설정 업데이트',
    description: '토큰 기준 지역별 알림 설정을 일괄 업데이트한다.',
  })
  @CustomApiOkResponse(NotificationSettingsResponseDto)
  @AuthPublic()
  @Patch('settings/regions')
  updateRegionSettings(
    @Body() requestDto: UpdateNotificationRegionSettingsRequestDto,
  ) {
    return this.notificationTokenService.updateRegionSettings(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 토큰 현재 위치 업데이트',
    description:
      '토큰 기준 현재 위치를 최신값으로 저장한다. 비회원 유저도 토큰만 있으면 위치를 갱신할 수 있다.',
  })
  @CustomApiOkResponse(NotificationTokenResponseDto)
  @AuthPublic()
  @Patch('location')
  updateLocation(@Body() requestDto: UpdateNotificationTokenLocationRequestDto) {
    return this.notificationTokenService.updateLocation(requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 서비스 알림 단건 발송',
    description:
      '토큰 기준으로 서비스 알림을 단건 발송한다. 전체/서비스 알림이 켜진 토큰만 대상이다.',
  })
  @CustomApiOkResponse(SendPushResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post('admin/send')
  sendServicePush(@Body() requestDto: SendPushRequestDto) {
    return this.notificationTokenService.sendServicePush(requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 서비스 알림 전체 발송',
    description:
      '전체/서비스 알림이 켜진 모든 토큰에 서비스 알림을 발송한다.',
  })
  @CustomApiOkResponse(SendPushResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post('admin/send-all')
  sendServicePushAll(@Body() requestDto: SendPushRequestDto) {
    return this.notificationTokenService.sendServicePushAll(requestDto);
  }

  @ApiOperation({
    summary: '[BUSINESS] 지역 할인 광고 대상 수 조회',
    description: '선택한 지역/거리 기준으로 광고 대상 토큰 수를 조회한다.',
  })
  @CustomApiOkResponse(RegionAdPreviewResponseDto)
  @AuthRoles(RoleEnum.BUSINESS)
  @Post('region-ad/preview')
  previewRegionAd(@Body() requestDto: RegionAdRequestDto) {
    return this.notificationTokenService.previewRegionAd(requestDto);
  }

  @ApiOperation({
    summary: '[BUSINESS] 지역 할인 광고 발송',
    description: '선택한 지역/거리 기준으로 광고 푸시를 발송한다.',
  })
  @CustomApiOkResponse(SendPushResponseDto)
  @AuthRoles(RoleEnum.BUSINESS)
  @Post('region-ad/send')
  sendRegionAd(@Req() request: CustomRequest, @Body() requestDto: RegionAdRequestDto) {
    const userId = request.user?.sub;
    if (!userId) {
      throw new BadRequestException('userId가 없습니다.');
    }
    return this.notificationTokenService.sendRegionAd(requestDto, userId);
  }
}
