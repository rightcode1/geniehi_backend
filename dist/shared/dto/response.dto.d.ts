export declare class ResponseDto<T> {
    data?: T;
    meta?: {
        page: number;
        limit: number;
        totalPage: number;
        totalCount: number;
    };
    constructor(data?: T, meta?: {
        page: number;
        limit: number;
        totalPage: number;
        totalCount: number;
    });
}
