import { Column, Entity, Index } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

export enum TermsTypeEnum {
  SERVICE = 'SERVICE',
  PRIVACY = 'PRIVACY',
  CONTACT = 'CONTACT',
}

export const TERMS_TITLES: Record<TermsTypeEnum, string> = {
  SERVICE: '서비스 이용약관',
  PRIVACY: '개인정보 처리방침',
  CONTACT: '연락처(지인망) 연결 동의',
};

@Entity({ name: 'terms', comment: '약관' })
export class Terms extends CustomBaseEntity {
  @Index({ unique: true })
  @Column({
    type: 'enum',
    enum: TermsTypeEnum,
    nullable: false,
    comment: '약관 종류',
  })
  type: TermsTypeEnum;

  @Column({ type: 'text', nullable: false, comment: '약관 내용' })
  content: string;
}
