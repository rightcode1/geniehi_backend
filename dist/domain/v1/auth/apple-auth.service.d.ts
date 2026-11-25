export declare class AppleAuthService {
    private readonly logger;
    private privateKey?;
    exchangeAuthorizationCode(code: string): Promise<string | null>;
    revokeRefreshToken(refreshToken: string): Promise<boolean>;
    private get clientId();
    private post;
    private createClientSecret;
    private loadPrivateKey;
}
