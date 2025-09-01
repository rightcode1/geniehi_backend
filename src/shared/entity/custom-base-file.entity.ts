import { CustomBaseEntity } from './custom-base.entity';
import { Column } from 'typeorm';

export class CustomBaseFileEntity extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '파일 경로',
  })
  url: string;

  @Column({
    nullable: false,
    comment: '파일 사이즈',
  })
  size: number;

  @Column({
    nullable: false,
    comment: '파일명',
  })
  name: string;

  @Column({
    nullable: false,
    comment: '파일 타입',
  })
  type: string;
}
