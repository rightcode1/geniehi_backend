import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/** App Store Server Notifications V2 요청 본문 */
export class AppleNotificationRequestDto {
  @ApiProperty({ description: '서명된 알림 페이로드 (JWS)' })
  @IsString()
  @IsNotEmpty()
  readonly signedPayload: string;
}
