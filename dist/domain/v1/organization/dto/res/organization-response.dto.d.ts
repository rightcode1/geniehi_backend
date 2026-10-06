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
