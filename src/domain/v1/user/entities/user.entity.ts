import { Column, Entity, OneToMany } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { RoleEnum } from '../../../../shared/enum/role.enum';
import { NotificationToken } from '../../notification-token/entities/notification-token.entity';
import { UserAdminUpdateRequestDto } from '../dto/req/user-admin-update-request.dto';
import { BcryptUtils } from '../../../../shared/utils/bcrypt.utils';
import { CipherUtils } from '../../../../shared/utils/cipher.utils';
import { SnsTypeEnum } from '../../../../shared/enum/sns-type.enum';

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
    gender: string | null;
  }) {
    super();

    if (props) {
      this.username = props.username;
      this.password = props.password;
      this.role = props.role;
      this.tel = props.tel;
      this.name = props.name;
    }
  }

  @Column({
    nullable: false,
    unique: true,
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
    comment: '권한',
    enum: [RoleEnum],
  })
  role: RoleEnum;

  @Column({
    type: 'enum',
    nullable: false,
    comment: 'SNS 타입',
    enum: [SnsTypeEnum],
  })
  provider: SnsTypeEnum;

  @Column({
    nullable: false,
    comment: '연락처',
  })
  tel: string;

  @Column({
    nullable: false,
    comment: '실명',
  })
  name: string;

  @Column({
    type: String,
    nullable: true,
    comment: '성별',
  })
  gender: string | null;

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

  @OneToMany(
    () => NotificationToken,
    (notificationToken) => notificationToken.user,
    { cascade: true },
  )
  notificationTokens: NotificationToken[];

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
