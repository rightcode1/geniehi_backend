import { CustomBaseFileEntity } from '../../../../shared/entity/custom-base-file.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Banner } from './banner.entity';

@Entity({
  comment: '광고 배너 이미지',
})
export class BannerImage extends CustomBaseFileEntity {
  @Column({
    nullable: false,
    comment: '광고 배너 고유키',
  })
  bannerId: number;

  @JoinColumn({ name: 'bannerId' })
  @ManyToOne(() => Banner, (banner) => banner.images)
  banner: Banner;
}
