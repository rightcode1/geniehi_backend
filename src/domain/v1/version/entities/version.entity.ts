import { Column, Entity } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

@Entity({
  comment: '앱 버전',
})
export class Version extends CustomBaseEntity {
  @Column({
    nullable: false,
    default: 1,
    comment: '안드로이드 앱 버전',
  })
  aosVer: number;

  @Column({
    nullable: false,
    default: 1,
    comment: '아이폰 앱 버전',
  })
  iosVer: number;
}
