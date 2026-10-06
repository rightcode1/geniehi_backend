import { ResponseBodyV2DecodedPayload } from '@apple/app-store-server-library';
import { StoreSubscriptionState } from './store-subscription-state';
export declare class AppleStoreClient {
    private readonly logger;
    private clients?;
    private verifiers?;
    private get bundleId();
    private init;
    getSubscriptionState(transactionId: string): Promise<StoreSubscriptionState>;
    private getSubscriptionStateIn;
    private toStatus;
    decodeNotification(signedPayload: string): Promise<{
        notification: ResponseBodyV2DecodedPayload;
        transactionId?: string;
    }>;
}
