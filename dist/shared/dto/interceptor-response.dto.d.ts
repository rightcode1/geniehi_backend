export interface InterceptorResponseDto<T> {
    statusCode: number;
    success: boolean;
    message: string;
    data: T | object;
}
