import { Type } from '@nestjs/common';
export declare const CustomApiOkResponse: <TModel extends Type<unknown> | null>(model?: TModel, isArray?: boolean) => <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
