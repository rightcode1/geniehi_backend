import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity } from 'typeorm';

@Entity({
  comment: '문의 정보',
})
export class Inquiry extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '유저 토큰',
  })
  token: string;

  @Column({ nullable: false, comment: '제목' })
  title: string;

  @Column({ nullable: false, comment: '내용' })
  content: string;

  @Column({ nullable: true, comment: '답변 제목' })
  replyTitle: string;

  @Column({ nullable: true, comment: '답변 내용' })
  replyContent: string;

  @Column({ nullable: true, comment: '답변 일자' })
  replyDate: string;
}
