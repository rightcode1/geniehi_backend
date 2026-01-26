export declare class CompanyStatDiscountDto {
    discountId: number;
    discountName: string;
    impressionCount: number;
    clickCount: number;
}
export declare class CompanyStatSeriesDto {
    date: string;
    impressionCount: number;
    clickCount: number;
}
export declare class CompanyStatResponseDto {
    totalImpressionCount: number;
    totalClickCount: number;
    byDiscount: CompanyStatDiscountDto[];
    series: CompanyStatSeriesDto[];
}
