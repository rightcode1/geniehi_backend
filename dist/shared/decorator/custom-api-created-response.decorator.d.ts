import { Type } from '@nestjs/common';
export declare const CustomApiCreatedResponse: <TModel extends Type<unknown> | null>(model?: TModel) => <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
