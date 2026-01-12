// interest.entity.ts
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity({ comment: '관심 정보' })
@Index(['userId'])
export class Interest extends CustomBaseEntity {
  @Column({
    type: 'int',
    nullable: true,
    comment: '유저 ID',
  })
  userId: number | null; // ✅ 여기 핵심

  @ManyToOne(() => User, (user) => user.interests, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'userId' })
  user: User | null; // ✅ 이것도 같이 맞추는 게 좋음

  @Column({
    nullable: true,
    comment: '유저 토큰(비회원 식별)',
  })
  token: string;

  @Column({ nullable: false, comment: '카테고리명' })
  category: string;

  @Column({ nullable: false, comment: '지역' })
  region: string;

  @Column({ nullable: false, comment: '선택 여부' })
  isChoice: boolean;
}
