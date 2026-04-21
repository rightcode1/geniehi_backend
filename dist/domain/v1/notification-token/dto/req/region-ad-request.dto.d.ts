export declare class RegionAdRequestDto {
    discountId: number;
    adType: 'radius' | 'dong';
    centerLatitude?: number;
    centerLongitude?: number;
    distanceKm?: number;
    regions?: string[];
    targets?: Array<{
        region?: string;
        distanceKm?: number;
    }>;
    centerRegion?: string;
}
