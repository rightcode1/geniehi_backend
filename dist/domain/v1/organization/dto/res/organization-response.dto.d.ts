export declare class OrganizationResponseDto {
    id: number;
    name: string;
    code: string;
    contractCount: number;
    usedCount: number;
    createdAt: Date;
}
export declare class OrganizationCodeResponseDto {
    id: number;
    name: string;
}
export declare class OrganizationAdHistoryResponseDto {
    id: number;
    userId: number;
    userName?: string;
    username?: string;
    companyName?: string;
    discountName: string;
    adType: string;
    targetLabel: string;
    targetCount: number;
    successCount: number;
    createdAt: Date;
}
export declare class OrganizationCouponResponseDto {
    id: number;
    organizationId: number;
    organizationName?: string;
    name: string;
    type: string;
    distanceKm?: number | null;
    isNationwide: boolean;
    startAt: Date;
    endAt: Date;
    status: string;
    perUserLimit: number;
    usedCount?: number;
    usedUserCount?: number;
    remainingCount?: number;
    createdAt: Date;
}
export declare class OrganizationCouponUseResponseDto {
    id: number;
    userId: number;
    userName?: string;
    username?: string;
    companyName?: string;
    discountName?: string;
    targetLabel?: string;
    targetCount?: number;
    successCount?: number;
    usedAt: Date;
}
export declare class OrganizationMemberCompanyDto {
    id: number;
    name: string;
}
export declare class OrganizationMemberResponseDto {
    userId: number;
    username: string;
    name: string;
    tel: string;
    organizationJoinedAt?: Date | null;
    companies: OrganizationMemberCompanyDto[];
}
