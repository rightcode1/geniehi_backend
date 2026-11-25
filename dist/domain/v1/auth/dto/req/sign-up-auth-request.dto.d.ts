import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { User } from '../../../user/entities/user.entity';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../../../user/enum/user-gender.enum';
export declare class SignUpAuthRequestDto {
    readonly username: string;
    readonly role: RoleEnum;
    readonly provider: SnsTypeEnum;
    readonly snsAccessToken?: string;
    readonly appleAuthorizationCode?: string;
    readonly tel?: string;
    readonly name?: string;
    readonly affiliationName?: string;
    readonly gender: UserGenderEnum;
    toEntity(): Promise<User>;
}
