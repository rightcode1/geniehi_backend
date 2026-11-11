import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';
import { InterceptorResponseDto } from '../../shared/dto/interceptor-response.dto';
import { Response } from 'express';
import { ResponseDto } from '../../shared/dto/response.dto';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, InterceptorResponseDto<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ):
    | Observable<InterceptorResponseDto<T>>
    | Promise<Observable<InterceptorResponseDto<T>>> {
    /**
     * handle 은 Observable 을 반환한다.
     *
     * 따라서 RxJS 를 활용하여 이를 정제하고 데이터를 반환할 수 있다.
     */
    const http = context.switchToHttp();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((data: ResponseDto<T>) => ({
        statusCode: response.statusCode,
        success: true,
        message: response.statusMessage ?? null,
        meta: data?.meta,
        data: data ? (data.data ?? {}) : {},
      })),
    );
  }
}
