export declare function CustomApiFileRequest(props?: {
    isArray: boolean;
    fileName?: string;
}): <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
