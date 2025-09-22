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
    gender: UserGenderEnum;
    companies: CompanyResponseDto[];
    isActive: boolean;
    isBlacked: boolean;
    isPush: boolean;
    createdAt: Date;
}
