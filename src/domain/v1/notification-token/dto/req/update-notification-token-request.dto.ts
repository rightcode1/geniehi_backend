import { PartialType } from '@nestjs/swagger';
import { CreateNotificationTokenRequestDto } from './create-notification-token-request.dto';

export class UpdateNotificationTokenRequestDto extends PartialType(
  CreateNotificationTokenRequestDto,
) {}
