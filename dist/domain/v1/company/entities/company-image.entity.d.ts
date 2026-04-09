import { CustomBaseFileEntity } from '../../../../shared/entity/custom-base-file.entity';
import { Company } from './company.entity';
export declare class CompanyImage extends CustomBaseFileEntity {
    companyId: number;
    displayOrder: number;
    company: Company;
}
