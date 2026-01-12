// interest.entity.ts
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity({ comment: '관심 정보' })
@Index(['userId']) // 조회 성능
export class Interest extends CustomBaseEntity {
  @Column({
    type: 'int',
    nullable: true, // 처음부터 user 귀속이 목표면 false
    comment: '유저 ID',
  })
  userId: number;

  @ManyToOne(() => User, (user) => user.interests, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    nullable: true, // ✅ 기존 token 기반을 유지하려면 true 권장
    comment: '유저 토큰(레거시)',
  })
  token: string;

  @Column({ nullable: false, comment: '카테고리명' })
  category: string;

  @Column({ nullable: false, comment: '지역' })
  region: string;

  @Column({ nullable: false, comment: '선택 여부' })
  isChoice: boolean;
}
