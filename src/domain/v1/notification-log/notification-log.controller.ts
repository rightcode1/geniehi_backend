import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationLogService } from './notification-log.service';
import { QueryNotificationLogRequestDto } from './dto/req/query-notification-log-request.dto';
import { NotificationLogResponseDto } from './dto/res/notification-log-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';

@ApiTags('NotificationLog - 푸시 알림 로그')
@Controller('notificationLog')
export class NotificationLogController {
  constructor(private readonly notificationLogService: NotificationLogService) {}

  @ApiOperation({
    summary: '[ADMIN] 푸시 알림 로그 리스트',
  })
  @CustomApiOkResponse(NotificationLogResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get('list')
  findAll(@Query() queries: QueryNotificationLogRequestDto) {
    return this.notificationLogService.findAll(queries);
  }
}
