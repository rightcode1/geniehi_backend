export declare class SolapiUtils {
    static sendSMS(params: {
        text: string;
        to: string;
    }): Promise<import("solapi").DetailGroupMessageResponse>;
}
