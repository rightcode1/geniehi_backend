import { Type } from '@nestjs/common';
import { baseResponse } from '../dto/responseSuccess.dto';
export declare class DataResponse<T> extends baseResponse {
    data: T;
}
export declare const ApiDataResponse: <TModel extends Type<unknown>>(model: TModel) => <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
