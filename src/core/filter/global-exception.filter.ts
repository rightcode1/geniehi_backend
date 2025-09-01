import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException, Error)
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException | Error, host: ArgumentsHost): any {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionRes = exception.getResponse();

      console.log(exceptionRes);

      let message: string = exception.message;

      if (typeof exceptionRes === 'object') {
        if (typeof exceptionRes['message'] === 'string') {
          message = exceptionRes['message'];
        } else {
          message = (exceptionRes['message'] as Array<string>)[0];
        }
      }

      response.status(status).json({
        statusCode: status,
        success: false,
        message: message,
        data: {},
      });
    } else {
      /* HTTP 이외 예외 처리 */
      const status = HttpStatus.INTERNAL_SERVER_ERROR;

      response.status(status).json({
        statusCode: status,
        success: false,
        message: exception.message,
        data: {},
      });
    }
  }
}
