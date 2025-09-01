import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity } from 'typeorm';
import { AuthCertCodeEnum } from '../enum/auth-cert-code.enum';

@Entity()
export class AuthCertCode extends CustomBaseEntity {
  constructor(val?: {
    code: string;
    type: AuthCertCodeEnum;
    tel: string;
    expireAt: Date;
  }) {
    super();

    if (val) {
      this.code = val.code;
      this.type = val.type;
      this.tel = val.tel;
      this.expireAt = val.expireAt;
    }
  }

  @Column({
    nullable: false,
    comment: '전송된 휴대번호',
  })
  tel: string;

  @Column({
    nullable: false,
    comment: '인증 코드',
  })
  code: string;

  @Column({
    nullable: false,
    comment: '인증 코드 타입',
    enum: [AuthCertCodeEnum],
  })
  type: AuthCertCodeEnum;

  @Column({
    nullable: false,
    comment: '인증 코드 만료 시간 (3분)',
  })
  expireAt: Date;

  @Column({
    nullable: false,
    default: false,
    comment: '인증 코드 사용 여부',
  })
  used: boolean;

  /**
   * 인증을 성공시킨다.
   */
  certComplete() {
    this.used = true;

    return this;
  }
}
