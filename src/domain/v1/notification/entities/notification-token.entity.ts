import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'notification_token', comment: 'FCM 기기 토큰' })
export class NotificationToken extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false })
  userId: number;

  @Index({ unique: true })
  @Column({ nullable: false, comment: 'FCM 토큰' })
  token: string;

  @Column({ type: 'varchar', nullable: true, comment: 'ios / android' })
  platform: string | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
