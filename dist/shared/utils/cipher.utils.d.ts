export declare class CipherUtils {
    static encryptWithAES256CTR(text: string): Promise<string>;
    static decryptWithAES256CTR(encrypted: string): Promise<string>;
}
