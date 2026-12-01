import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../entities/user.entity';
import { TelUtils } from '../../../../../shared/utils/tel.utils';
import { CipherUtils } from '../../../../../shared/utils/cipher.utils';

export class UserRegionResponseDto {
  @ApiProperty() enabled: boolean;
  @ApiProperty({ nullable: true }) address: string | null;
  @ApiProperty({ nullable: true }) latitude: number | null;
  @ApiProperty({ nullable: true }) longitude: number | null;
  @ApiProperty() radiusKm: number;
}

export class UserNotificationResponseDto {
  @ApiProperty({ description: '이용 알림' }) service: boolean;
  @ApiProperty({ description: '새 질문 알림' }) newQuestion: boolean;
  @ApiProperty({ description: '새 답변 알림' }) newAnswer: boolean;
}

export class UserMeResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: '010-****-5678' }) maskedTel: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: UserRegionResponseDto }) region: UserRegionResponseDto;
  @ApiProperty({ type: UserNotificationResponseDto })
  notification: UserNotificationResponseDto;
  @ApiProperty({ nullable: true }) contactsSyncedAt: Date | null;

  static async from(user: User): Promise<UserMeResponseDto> {
    const tel = await CipherUtils.decryptWithAES256CTR(user.tel);
    return {
      id: user.id,
      maskedTel: TelUtils.mask(tel),
      createdAt: user.createdAt,
      region: {
        enabled: user.regionEnabled,
        address: user.regionAddress,
        latitude: user.latitude,
        longitude: user.longitude,
        radiusKm: user.radiusKm,
      },
      notification: {
        service: user.pushService,
        newQuestion: user.pushNewQuestion,
        newAnswer: user.pushNewAnswer,
      },
      contactsSyncedAt: user.contactsSyncedAt,
    };
  }
}

export class UserAdminResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() maskedTel: string;
  @ApiProperty() role: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ nullable: true }) lastLoginAt: Date | null;

  static async from(user: User): Promise<UserAdminResponseDto> {
    const tel = await CipherUtils.decryptWithAES256CTR(user.tel);
    return {
      id: user.id,
      maskedTel: TelUtils.mask(tel),
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    };
  }
}
