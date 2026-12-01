import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../../../shared/decorator/auth.decorator';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { NotificationService } from './notification.service';
import {
  RegisterTokenRequestDto,
  RemoveTokenRequestDto,
} from './dto/req/register-token-request.dto';
import { QueryNotificationRequestDto } from './dto/req/query-notification-request.dto';
import { NotificationResponseDto } from './dto/res/notification-response.dto';

@ApiTags('Notification - 알림')
@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @ApiOperation({ summary: 'FCM 토큰 등록' })
  @Post('token')
  registerToken(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: RegisterTokenRequestDto,
  ) {
    return this.notificationService.registerToken(user.sub, requestDto);
  }

  @ApiOperation({ summary: 'FCM 토큰 삭제' })
  @Delete('token')
  removeToken(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: RemoveTokenRequestDto,
  ) {
    return this.notificationService.removeToken(user.sub, requestDto.token);
  }

  @ApiOperation({ summary: '알림 목록' })
  @CustomApiOkResponse(NotificationResponseDto, true)
  @Get()
  findAll(
    @AuthUser() user: CustomJwtPayload,
    @Query() queries: QueryNotificationRequestDto,
  ) {
    return this.notificationService.findAll(user.sub, queries);
  }

  @ApiOperation({ summary: '읽지 않은 알림 수' })
  @Get('unread-count')
  unreadCount(@AuthUser() user: CustomJwtPayload) {
    return this.notificationService.unreadCount(user.sub);
  }

  @ApiOperation({ summary: '모두 읽음' })
  @Patch('read-all')
  readAll(@AuthUser() user: CustomJwtPayload) {
    return this.notificationService.readAll(user.sub);
  }

  @ApiOperation({ summary: '알림 하나 읽음' })
  @Patch(':id/read')
  readOne(
    @AuthUser() user: CustomJwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificationService.readOne(user.sub, id);
  }
}
