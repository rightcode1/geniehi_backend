import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../../../user/enum/user-gender.enum';
import { User } from '../../../user/entities/user.entity';
export declare class SignUpBusinessAuthRequestDto {
    readonly username: string;
    readonly provider: SnsTypeEnum;
    readonly gender: UserGenderEnum;
    readonly name?: string;
    readonly tel?: string;
    readonly companyName: string;
    readonly companyCategory: string;
    readonly companyAddress: string;
    readonly companyAddressDetail?: string;
    readonly companyLatitude?: number;
    readonly companyLongitude?: number;
    readonly companyTel: string;
    readonly organizationCode?: string;
    readonly image?: unknown;
    toUserEntity(): Promise<User>;
}
