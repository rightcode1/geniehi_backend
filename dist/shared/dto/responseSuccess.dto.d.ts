interface ISuccess<T> {
    readonly message?: string;
    readonly meta?: IMeta;
    readonly data?: T;
}
interface IMeta {
    readonly limit: number;
    readonly page: number;
    readonly totalCount: number;
    readonly totalPage: number;
}
export declare class baseResponse {
    statusCode: number;
    message: string;
}
export declare class Meta implements IMeta {
    readonly limit: number;
    readonly page: number;
    readonly totalCount: number;
    readonly totalPage: number;
    constructor(props: IMeta);
}
export declare class ResponseSuccessDto<T> extends baseResponse {
    readonly data?: Array<T> | T;
    readonly meta?: Meta;
    constructor(data?: ISuccess<T>);
}
export {};
