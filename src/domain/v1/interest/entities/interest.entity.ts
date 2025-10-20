import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity } from 'typeorm';

@Entity({
  comment: '관심 정보',
})
export class Interest extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '유저 토큰',
  })
  token: string;

  @Column({ nullable: false, comment: '카테고리명' })
  category: string;

  @Column({ nullable: false, comment: '지역' })
  region: string;

  @Column({ nullable: false, comment: '선택 여부' })
  isChoice: boolean;
}
