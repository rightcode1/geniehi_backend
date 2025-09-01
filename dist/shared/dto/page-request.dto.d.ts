export declare abstract class PageRequestDto {
    page: number;
    limit: number;
    getSkip(): number | undefined;
    getLimit(): number | undefined;
    getPagingProps(): {
        take: number | undefined;
        skip: number | undefined;
    };
    getMeta(totalCount: number): {
        page: number;
        limit: number;
        totalPage: number;
        totalCount: number;
    };
}
