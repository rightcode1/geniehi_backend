import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

@Entity({
  comment: 'FCM 알림 토큰',
})
export class NotificationToken extends CustomBaseEntity {
  constructor(props: { userId?: number; token: string }) {
    super();

    if (props) {
      this.userId = props.userId ?? null;
      this.token = props.token;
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

  @ManyToOne(() => User, (user) => user.notificationTokens)
  @JoinColumn({ name: 'userId' })
  user: User;

  async updateUserId(userId: number) {
    this.userId = userId;
    await this.save();
  }
}
