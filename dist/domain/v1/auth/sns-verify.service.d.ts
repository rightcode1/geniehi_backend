import { SnsTypeEnum } from '../../../shared/enum/sns-type.enum';
export declare class SnsVerifyService {
    private readonly logger;
    supportsVerification(provider?: SnsTypeEnum | null): boolean;
    assertSnsIdentity(provider: SnsTypeEnum | undefined | null, snsId: string, accessToken?: string): Promise<void>;
    private isTokenRequired;
    private fetchNaverId;
    private fetchKakaoId;
    private request;
}
