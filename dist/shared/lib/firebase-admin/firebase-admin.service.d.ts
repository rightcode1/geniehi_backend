type AppPushResult = {
    successCount: number;
    failureCount: number;
    errorCodes: string[];
};
export declare class FirebaseAdminService {
    appPush(message: string, registrationTokens: string[], data?: any, title?: string): Promise<AppPushResult>;
}
export {};
