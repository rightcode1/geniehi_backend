export declare class RegionAdTargetRequestDto {
    region: string;
    distanceKm: number;
}
export declare class RegionAdRequestDto {
    discountId: number;
    targets: RegionAdTargetRequestDto[];
}
