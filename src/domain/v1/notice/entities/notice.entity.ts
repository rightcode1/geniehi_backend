import { Column, Entity } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { UpdateNoticeRequestDto } from '../dto/req/update-notice-request.dto';

@Entity({
  comment: '공지사항',
})
export class Notice extends CustomBaseEntity {
  constructor(props: { title: string; content: string }) {
    super();

    if (props) {
      this.title = props.title;
      this.content = props.content;
    }
  }

  @Column({
    nullable: false,
    comment: '제목',
  })
  title: string;

  @Column({
    nullable: false,
    comment: '내용',
  })
  content: string;

  async update(requestDto: UpdateNoticeRequestDto) {
    this.title = requestDto.title ?? this.title;
    this.content = requestDto.content ?? this.content;

    await this.save();
  }
}
