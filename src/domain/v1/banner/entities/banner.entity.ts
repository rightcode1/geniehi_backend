import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BannerImage } from './banner-image.entity'; // 기존 DiscountImage 사용중이면 타입만 교체하세요.

@Entity({
  name: 'banner',
  comment: '광고 배너',
})
export class Banner extends CustomBaseEntity {
  @Column({ type: 'varchar', length: 255, nullable: false, comment: '광고명' })
  name: string;

  @Column({ type: 'varchar', length: 50, nullable: false, comment: '구분' })
  diff: string;

  // url은 옵셔널
  @Column({ type: 'varchar', length: 1024, nullable: true, comment: 'URL' })
  url?: string | null;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
    comment: '활성 여부',
  })
  active: boolean;


  @Column({ type: 'timestamp', nullable: true, comment: '시작일' })
  startAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true, comment: '마감일' })
  endAt?: Date | null;

  @Column({ type: 'int', nullable: false, default: 0, comment: '노출수' })
  impressionCount: number;

  @Column({ type: 'int', nullable: false, default: 0, comment: '조회수' })
  clickCount: number;
  // 이미지 리스트 (다수)
  @OneToMany(() => BannerImage, (image) => image.banner, { cascade: true })
  images: BannerImage[];

  // 썸네일(단일) — 별도 FK 보유
  @ManyToOne(() => BannerImage, { nullable: true })
  @JoinColumn({ name: 'thumbnailImageId' })
  thumbnail?: BannerImage | null;
}
