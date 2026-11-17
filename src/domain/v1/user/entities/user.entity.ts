import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { RoleEnum } from '../../../../shared/enum/role.enum';
import { NotificationToken } from '../../notification-token/entities/notification-token.entity';
import { UserAdminUpdateRequestDto } from '../dto/req/user-admin-update-request.dto';
import { BcryptUtils } from '../../../../shared/utils/bcrypt.utils';
import { CipherUtils } from '../../../../shared/utils/cipher.utils';
import { SnsTypeEnum } from '../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../enum/user-gender.enum';
import { Company } from '../../company/entities/company.entity';
import { Interest } from '../../interest/entities/interest.entity';
import { Organization } from '../../organization/entities/organization.entity';

@Entity({
  comment: '유저',
})
export class User extends CustomBaseEntity {
  constructor(props?: {
    username: string;
    password: string;
    role: RoleEnum;
    provider: SnsTypeEnum;
    tel: string;
    name: string;
    gender: UserGenderEnum;
    affiliationName?: string;
  }) {
    super();

    if (props) {
      this.username = props.username;
      this.password = props.password;
      this.role = props.role;
      this.tel = props.tel;
      this.provider = props.provider;
      this.name = props.name;
      this.gender = props.gender;
      this.affiliationName = props.affiliationName ?? null;
    }
  }

  @Column({
    nullable: false,
    comment: '계정',
  })
  username: string;

  @Column({
    nullable: false,
    comment: '패스워드',
  })
  password: string;

  @Column({
    type: 'enum',
    nullable: false,
    enum: RoleEnum,
    comment: '권한',
  })
  role: RoleEnum;

  @Column({
    type: 'enum',
    nullable: false,
    enum: SnsTypeEnum,
    comment: 'SNS 타입',
  })
  provider: SnsTypeEnum;

  @Column({
    nullable: false,
    comment: '연락처',
  })
  tel: string;

  @Column({
    nullable: false,
    comment: '이름',
  })
  name: string;

  @Column({
    type: 'enum',
    nullable: false,
    enum: UserGenderEnum,
    comment: '성별',
  })
  gender: UserGenderEnum;

  @Column({
    type: 'varchar',
    nullable: true,
    comment: '소속단체명',
  })
  affiliationName: string | null;

  /** Apple 로그인 회원의 refresh token (AES 암호화). 탈퇴 시 Apple 토큰 revoke 에 사용한다. */
  @Column({
    type: 'varchar',
    nullable: true,
    select: false,
    comment: 'Apple refresh token (암호화, 탈퇴 시 revoke 용)',
  })
  appleRefreshToken: string | null;

  @Column({ nullable: false, default: true, comment: '앱 푸시 여부' })
  isPush: boolean;

  @Column({
    nullable: false,
    default: true,
    type: 'boolean',
    comment: '활성화 여부',
  })
  isActive: boolean;

  @Column({
    nullable: false,
    default: false,
    type: 'boolean',
    comment: '블랙 여부',
  })
  isBlacked: boolean;

  @Column({
    type: 'int',
    nullable: true,
    comment: '소속 단체 id (단체 코드 등록)',
  })
  organizationId: number | null;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '단체 코드 등록 일시',
  })
  organizationJoinedAt: Date | null;

  @ManyToOne(() => Organization, (organization) => organization.users, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'organizationId' })
  organization?: Organization | null;

  @OneToMany(
    () => NotificationToken,
    (notificationToken) => notificationToken.user,
    { cascade: true },
  )
  notificationTokens: NotificationToken[];

  @OneToMany(() => Company, (company) => company.user, { cascade: true })
  companies: Company[];

  @OneToMany(() => Interest, (interest) => interest.user, { cascade: true })
  interests: Interest[];

  async adminUpdate(requestDto: UserAdminUpdateRequestDto) {
    this.username = requestDto.username ?? this.username;

    if (requestDto.password) {
      this.password = await BcryptUtils.encrypt(requestDto.password);
    }

    this.name = requestDto.name ?? this.name;
    if (requestDto.tel) {
      this.tel = await CipherUtils.encryptWithAES256CTR(requestDto.tel);
    }
    this.isActive = requestDto.isActive ?? this.isActive;

    await this.save();
  }
}
