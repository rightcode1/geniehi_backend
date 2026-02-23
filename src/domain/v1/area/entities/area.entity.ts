import { Column, Entity } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { UpdateAreaRequestDto } from '../dto/req/update-area-request.dto';

@Entity({
  name: 'area',
  comment: '지역',
})
export class Area extends CustomBaseEntity {
  constructor(props?: {
    si: string;
    gu: string;
    dong?: string;
    address: string;
    latitude: number;
    longitude: number;
  }) {
    super();

    if (props) {
      this.si = props.si;
      this.gu = props.gu;
      this.dong = props.dong ?? null;
      this.address = props.address;
      this.latitude = props.latitude;
      this.longitude = props.longitude;
    }
  }

  @Column({ type: 'varchar', length: 50, nullable: false, comment: '시' })
  si: string;

  @Column({ type: 'varchar', length: 50, nullable: false, comment: '구' })
  gu: string;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '동' })
  dong?: string | null;

  @Column({ type: 'varchar', length: 255, nullable: false, comment: '주소' })
  address: string;

  @Column({ type: 'float', nullable: false, comment: '위도' })
  latitude: number;

  @Column({ type: 'float', nullable: false, comment: '경도' })
  longitude: number;

  async update(requestDto: UpdateAreaRequestDto) {
    this.si = requestDto.si ?? this.si;
    this.gu = requestDto.gu ?? this.gu;
    this.dong = requestDto.dong ?? this.dong;
    this.address = requestDto.address ?? this.address;
    this.latitude = requestDto.latitude ?? this.latitude;
    this.longitude = requestDto.longitude ?? this.longitude;

    await this.save();
  }
}
