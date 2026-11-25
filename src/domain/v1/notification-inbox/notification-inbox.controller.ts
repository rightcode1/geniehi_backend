import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationInboxService } from './notification-inbox.service';
import { NotificationInboxTokenRequestDto } from './dto/req/notification-inbox-token-request.dto';
import {
  NotificationInboxResponseDto,
  NotificationInboxUnreadCountResponseDto,
} from './dto/res/notification-inbox-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';

/**
 * 기기별 알림함. 비로그인 기기도 푸시를 받으므로 FCM 토큰으로 조회한다.
 */
@ApiTags('NotificationInbox - 알림함')
@Controller('notification-inbox')
export class NotificationInboxController {
  constructor(private readonly inboxService: NotificationInboxService) {}

  @ApiOperation({
    summary: '[NONE] 알림 목록',
    description:
      '이 기기(FCM 토큰)로 받은 알림을 최신순으로 최대 100건 조회한다.',
  })
  @CustomApiOkResponse(NotificationInboxResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() query: NotificationInboxTokenRequestDto) {
    return this.inboxService.findAll(query.token);
  }

  @ApiOperation({ summary: '[NONE] 읽지 않은 알림 수' })
  @CustomApiOkResponse(NotificationInboxUnreadCountResponseDto)
  @AuthPublic()
  @Get('unread-count')
  unreadCount(@Query() query: NotificationInboxTokenRequestDto) {
    return this.inboxService.unreadCount(query.token);
  }

  @ApiOperation({ summary: '[NONE] 전체 읽음 처리' })
  @AuthPublic()
  @Patch('read-all')
  readAll(@Query() query: NotificationInboxTokenRequestDto) {
    return this.inboxService.readAll(query.token);
  }

  @ApiOperation({ summary: '[NONE] 알림 전체 삭제' })
  @AuthPublic()
  @Delete()
  clear(@Query() query: NotificationInboxTokenRequestDto) {
    return this.inboxService.clear(query.token);
  }

  @ApiOperation({ summary: '[NONE] 알림 1건 삭제' })
  @AuthPublic()
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: NotificationInboxTokenRequestDto,
  ) {
    return this.inboxService.remove(query.token, id);
  }
}
