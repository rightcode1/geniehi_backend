export declare class RegionAdRequestDto {
    discountId: number;
    couponId?: number;
    organizationCouponId?: number;
    adType: 'radius' | 'dong';
    centerLatitude?: number;
    centerLongitude?: number;
    distanceKm?: number;
    isNationwide?: boolean;
    regions?: string[];
    targets?: Array<{
        region?: string;
        distanceKm?: number;
    }>;
    centerRegion?: string;
}
