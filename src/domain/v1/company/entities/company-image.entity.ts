import { CustomBaseFileEntity } from '../../../../shared/entity/custom-base-file.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity({
  comment: '업체 이미지',
})
export class CompanyImage extends CustomBaseFileEntity {
  @Column({
    nullable: false,
    comment: '업체 고유키',
  })
  companyId: number;

  @Column({
    nullable: false,
    default: 0,
    comment: '노출 순서',
  })
  displayOrder: number;

  @JoinColumn({ name: 'companyId' })
  @ManyToOne(() => Company, (company) => company.images)
  company: Company;
}
