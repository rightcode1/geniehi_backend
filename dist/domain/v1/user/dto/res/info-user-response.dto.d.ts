import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { UserGenderEnum } from '../../enum/user-gender.enum';
import { CompanyResponseDto } from '../../../company/dto/res/company-response.dto';
export declare class InfoUserResponseDto {
    id: number;
    provider: string;
    username: string;
    role: RoleEnum;
    tel: string;
    name: string;
    affiliationName?: string;
    organizationId?: number | null;
    organizationName?: string;
    gender: UserGenderEnum;
    companies: CompanyResponseDto[];
    interestRegions?: string[];
    interestRegionsLabel?: string;
    interestCategories?: string[];
    interestCategoriesLabel?: string;
    isActive: boolean;
    isBlacked: boolean;
    isPush: boolean;
    createdAt: Date;
}
