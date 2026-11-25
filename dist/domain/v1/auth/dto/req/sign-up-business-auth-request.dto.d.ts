import { SnsTypeEnum } from '../../../../../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../../../user/enum/user-gender.enum';
import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';
import { User } from '../../../user/entities/user.entity';
export declare class SignUpBusinessAuthRequestDto {
    readonly username: string;
    readonly provider: SnsTypeEnum;
    readonly snsAccessToken?: string;
    readonly appleAuthorizationCode?: string;
    readonly gender: UserGenderEnum;
    readonly name?: string;
    readonly tel?: string;
    readonly companyName: string;
    readonly companyCategory: string;
    readonly companyAddress: string;
    readonly companyAddressDetail?: string;
    readonly companyOwnerName?: string;
    readonly companyLatitude?: number;
    readonly companyLongitude?: number;
    readonly companyTel: string;
    readonly organizationCode?: string;
    readonly subscriptionPlatform?: SubscriptionPlatformEnum;
    readonly subscriptionTransactionId?: string;
    readonly subscriptionPurchaseToken?: string;
    readonly image?: unknown;
    toUserEntity(): Promise<User>;
}
