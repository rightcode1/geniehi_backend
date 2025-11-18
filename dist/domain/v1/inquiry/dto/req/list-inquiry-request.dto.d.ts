declare const ListInquiryRequestDto_base: import("@nestjs/common").Type<Partial<unknown>>;
export declare class ListInquiryRequestDto extends ListInquiryRequestDto_base {
    readonly startDate: string;
    readonly endDate: string;
    readonly search: string;
    readonly userId: number;
    readonly isSuccess: string;
}
export {};
