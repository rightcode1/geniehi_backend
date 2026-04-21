export declare class RegionAdRequestDto {
    discountId: number;
    adType: 'radius' | 'dong';
    centerRegion?: string;
    distanceKm?: number;
    regions?: string[];
    targets?: Array<{
        region?: string;
        distanceKm?: number;
    }>;
}
