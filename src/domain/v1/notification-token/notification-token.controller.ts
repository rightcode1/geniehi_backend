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
} from '@nestjs/common';
import { NotificationTokenService } from './notification-token.service';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { UpdateNotificationTokenRequestDto } from './dto/req/update-notification-token-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';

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
}
