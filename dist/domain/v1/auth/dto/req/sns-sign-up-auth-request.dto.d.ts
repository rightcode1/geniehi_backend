import { RoleEnum } from '../../../../../shared/enum/role.enum';
import { User } from '../../../user/entities/user.entity';
import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
export declare class SignUpAuthRequestDto {
    readonly username: string;
    readonly provider: SnsTypeEnum;
    readonly role: RoleEnum;
    readonly tel: string;
    readonly name: string;
    readonly gender: string | null;
    toEntity(): Promise<User>;
}
