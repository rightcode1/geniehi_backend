import { Column, Entity, Index } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { RoleEnum } from '../../../../shared/enum/role.enum';

@Entity({ name: 'user', comment: '유저' })
export class User extends CustomBaseEntity {
  @Column({ nullable: false, comment: '휴대폰 번호 (AES 암호화)' })
  tel: string;

  @Index({ unique: true })
  @Column({
    nullable: false,
    length: 64,
    comment: '정규화한 휴대폰 번호의 SHA-256 (지인망 매칭용)',
  })
  telHash: string;

  @Column({
    type: 'enum',
    enum: RoleEnum,
    nullable: false,
    default: RoleEnum.USER,
    comment: '권한',
  })
  role: RoleEnum;

  @Column({ nullable: false, default: true, comment: '활성화 여부' })
  isActive: boolean;

  /* 알림 설정 */
  @Column({
    nullable: false,
    default: false,
    comment: '이용 알림 (공지·서비스 안내)',
  })
  pushService: boolean;

  @Column({ nullable: false, default: true, comment: '새 질문 알림' })
  pushNewQuestion: boolean;

  @Column({ nullable: false, default: true, comment: '새 답변 알림' })
  pushNewAnswer: boolean;

  /* 지역 설정 */
  @Column({ nullable: false, default: false, comment: '지역 설정 사용 여부' })
  regionEnabled: boolean;

  @Column({ type: 'varchar', nullable: true, comment: '지역 주소 (표시용)' })
  regionAddress: string | null;

  @Column({ type: 'double precision', nullable: true, comment: '지역 위도' })
  latitude: number | null;

  @Column({ type: 'double precision', nullable: true, comment: '지역 경도' })
  longitude: number | null;

  @Column({
    type: 'int',
    nullable: false,
    default: 3,
    comment: '지역 반경 (km)',
  })
  radiusKm: number;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '마지막 연락처 동기화 일시',
  })
  contactsSyncedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, comment: '약관 동의 일시' })
  termsAgreedAt: Date | null;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '마지막 로그인 일시',
  })
  lastLoginAt: Date | null;
}
