/** 스토어에서 확인한 소모성 상품 구매 */
export interface StoreProductPurchase {
  /** 스토어 상품 id */
  productId: string;
  /** 거래 고유 키 (iOS transactionId / Android orderId 또는 구매 토큰). 중복 발급 방지에 쓴다. */
  transactionKey: string;
  /** Production / Sandbox / Test */
  environment: string;
}
