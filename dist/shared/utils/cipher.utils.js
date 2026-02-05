"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CipherUtils = void 0;
const crypto_1 = require("crypto");
const util_1 = require("util");
class CipherUtils {
    static async encryptWithAES256CTR(text) {
        const iv = Buffer.from(process.env.CIPHER_IV, 'utf-8');
        const password = process.env.CIPHER_SECRET;
        const key = (await (0, util_1.promisify)(crypto_1.scrypt)(password, 'salt', 32));
        const cipher = (0, crypto_1.createCipheriv)('aes-256-ctr', key, iv, {});
        let encVal = cipher.update(text, 'utf-8', 'base64');
        encVal += cipher.final('base64');
        return encVal;
    }
    static async decryptWithAES256CTR(encrypted) {
        const iv = Buffer.from(process.env.CIPHER_IV, 'utf-8');
        const password = process.env.CIPHER_SECRET;
        const key = (await (0, util_1.promisify)(crypto_1.scrypt)(password, 'salt', 32));
        const decipher = (0, crypto_1.createDecipheriv)('aes-256-ctr', key, iv);
        let decVal = decipher.update(encrypted, 'base64', 'utf-8');
        decVal += decipher.final('utf-8');
        return decVal;
    }
}
exports.CipherUtils = CipherUtils;
//# sourceMappingURL=cipher.utils.js.map