import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, Index } from 'typeorm';
import { AuthCertCodeEnum } from '../enum/auth-cert-code.enum';

@Entity({ name: 'auth_cert_code', comment: 'SMS 인증번호' })
@Index(['tel', 'type'])
export class AuthCertCode extends CustomBaseEntity {
  @Column({ nullable: false, comment: '전송된 휴대번호 (AES 암호화)' })
  tel: string;

  @Column({ nullable: false, comment: '인증 코드 (AES 암호화)' })
  code: string;

  @Column({
    type: 'enum',
    enum: AuthCertCodeEnum,
    nullable: false,
    comment: '인증 코드 타입',
  })
  type: AuthCertCodeEnum;

  @Column({ type: 'timestamptz', nullable: false, comment: '만료 일시 (3분)' })
  expireAt: Date;

  @Column({ type: 'int', nullable: false, default: 0, comment: '틀린 횟수' })
  failCount: number;
}
