import { Type } from '@nestjs/common';
export declare const ApiListResponse: <TModel extends Type<unknown>>(model: TModel, meta?: any) => <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
