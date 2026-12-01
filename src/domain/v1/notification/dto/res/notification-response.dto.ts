import { ApiProperty } from '@nestjs/swagger';
import {
  Notification,
  NotificationTypeEnum,
} from '../../entities/notification.entity';

export class NotificationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: NotificationTypeEnum }) type: NotificationTypeEnum;
  @ApiProperty() title: string;
  @ApiProperty() body: string;
  @ApiProperty({ nullable: true }) questionId: number | null;
  @ApiProperty({ nullable: true }) inquiryId: number | null;
  @ApiProperty({ nullable: true }) noticeId: number | null;
  @ApiProperty() isRead: boolean;
  @ApiProperty() createdAt: Date;

  static from(entity: Notification): NotificationResponseDto {
    return {
      id: entity.id,
      type: entity.type,
      title: entity.title,
      body: entity.body,
      questionId: entity.questionId,
      inquiryId: entity.inquiryId,
      noticeId: entity.noticeId,
      isRead: entity.readAt != null,
      createdAt: entity.createdAt,
    };
  }
}
