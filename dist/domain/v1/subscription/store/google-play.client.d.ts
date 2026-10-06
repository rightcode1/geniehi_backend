import { StoreSubscriptionState } from './store-subscription-state';
export declare class GooglePlayClient {
    private readonly logger;
    private publisher?;
    get packageName(): string;
    private init;
    getSubscriptionState(purchaseToken: string): Promise<StoreSubscriptionState>;
    private toStatus;
}
