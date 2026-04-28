import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

@Entity({
  comment: 'FCM 알림 토큰',
})
export class NotificationToken extends CustomBaseEntity {
  constructor(props: {
    userId?: number;
    token: string;
    lastLatitude?: number | null;
    lastLongitude?: number | null;
    lastLocationUpdatedAt?: Date | null;
  }) {
    super();

    if (props) {
      this.userId = props.userId ?? null;
      this.token = props.token;
      this.lastLatitude = props.lastLatitude ?? null;
      this.lastLongitude = props.lastLongitude ?? null;
      this.lastLocationUpdatedAt = props.lastLocationUpdatedAt ?? null;
    }
  }

  @Column({
    type: Number,
    nullable: true,
    comment: '유저 고유키',
  })
  userId: number | null;

  @Column({ nullable: false, unique: true, comment: 'FCM 토큰' })
  token: string;

  @Column({
    type: 'boolean',
    default: true,
    comment: '전체 알림 수신 여부',
  })
  allEnabled: boolean;

  @Column({
    type: 'boolean',
    default: true,
    comment: '서비스 알림 수신 여부',
  })
  serviceEnabled: boolean;

  @Column({
    type: 'double precision',
    nullable: true,
    comment: '마지막 위치 위도',
  })
  lastLatitude: number | null;

  @Column({
    type: 'double precision',
    nullable: true,
    comment: '마지막 위치 경도',
  })
  lastLongitude: number | null;

  @Column({
    type: 'timestamp',
    nullable: true,
    comment: '마지막 위치 갱신 시각',
  })
  lastLocationUpdatedAt: Date | null;

  @ManyToOne(() => User, (user) => user.notificationTokens)
  @JoinColumn({ name: 'userId' })
  user: User;

  async updateUserId(userId: number) {
    this.userId = userId;
    await this.save();
  }

  async updateLastLocation(latitude: number, longitude: number) {
    this.lastLatitude = latitude;
    this.lastLongitude = longitude;
    this.lastLocationUpdatedAt = new Date();
    await this.save();
  }
}
