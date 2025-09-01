import { ArgumentsHost, ExceptionFilter, HttpException } from '@nestjs/common';
export declare class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException | Error, host: ArgumentsHost): any;
}
