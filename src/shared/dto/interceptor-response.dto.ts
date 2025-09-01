/**
 * Response Interceptor 가 최종적으로 응답을 반환하기 위한 DTO
 */
export interface InterceptorResponseDto<T> {
  statusCode: number;
  success: boolean;
  message: string;
  // meta: any;
  data: T | object;
}
