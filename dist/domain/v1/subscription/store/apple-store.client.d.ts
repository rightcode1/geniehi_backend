import { ResponseBodyV2DecodedPayload } from '@apple/app-store-server-library';
import { StoreProductPurchase } from './store-product-purchase';
import { StoreSubscriptionState } from './store-subscription-state';
export declare class AppleStoreClient {
    private readonly logger;
    private clients?;
    private verifiers?;
    private get bundleId();
    private init;
    getSubscriptionState(transactionId: string): Promise<StoreSubscriptionState>;
    getProductPurchase(transactionId: string): Promise<StoreProductPurchase>;
    private getSubscriptionStateIn;
    private toStatus;
    decodeNotification(signedPayload: string): Promise<{
        notification: ResponseBodyV2DecodedPayload;
        transactionId?: string;
        isConsumable: boolean;
    }>;
}
