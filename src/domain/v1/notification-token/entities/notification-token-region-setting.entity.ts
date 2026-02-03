import { Column, Entity, Index } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

@Entity({ comment: 'FCM 토큰 지역 알림 설정' })
@Index(['token', 'region'], { unique: true })
export class NotificationTokenRegionSetting extends CustomBaseEntity {
  @Column({ nullable: false, comment: 'FCM 토큰' })
  token: string;

  @Column({ nullable: false, comment: '지역' })
  region: string;

  @Column({
    type: 'boolean',
    default: true,
    comment: '해당 지역 알림 수신 여부',
  })
  enabled: boolean;
}
