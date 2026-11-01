import { StoreProductPurchase } from './store-product-purchase';
import { StoreSubscriptionState } from './store-subscription-state';
export declare class GooglePlayClient {
    private readonly logger;
    private publisher?;
    get packageName(): string;
    private init;
    getSubscriptionState(purchaseToken: string): Promise<StoreSubscriptionState>;
    getProductPurchase(productId: string, purchaseToken: string): Promise<StoreProductPurchase>;
    refundOrder(orderId: string, revoke: boolean): Promise<void>;
    private toStatus;
}
