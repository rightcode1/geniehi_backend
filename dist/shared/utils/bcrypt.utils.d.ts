export declare class BcryptUtils {
    static encrypt(text: string): Promise<string>;
    static match(text: string, hash: string): Promise<boolean>;
}
