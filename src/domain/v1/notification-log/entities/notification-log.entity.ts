import { Column, Entity } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

@Entity({ comment: '푸시 알림 전송 로그' })
export class NotificationLog extends CustomBaseEntity {
  @Column({ type: 'varchar', length: 500, comment: '메시지' })
  message: string;

  @Column({ type: 'int', default: 0, comment: '대상 토큰 수' })
  targetCount: number;

  @Column({ type: 'int', default: 0, comment: '성공 전송 수' })
  successCount: number;
}
