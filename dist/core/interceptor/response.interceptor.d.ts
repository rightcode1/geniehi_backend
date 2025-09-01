import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { InterceptorResponseDto } from '../../shared/dto/interceptor-response.dto';
export declare class ResponseInterceptor<T> implements NestInterceptor<T, InterceptorResponseDto<T>> {
    intercept(context: ExecutionContext, next: CallHandler<any>): Observable<InterceptorResponseDto<T>> | Promise<Observable<InterceptorResponseDto<T>>>;
}
