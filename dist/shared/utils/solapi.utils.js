"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SolapiUtils = void 0;
const solapi_1 = require("solapi");
class SolapiUtils {
    static async sendSMS(params) {
        const solapiMessageService = new solapi_1.SolapiMessageService(process.env.SOLAPI_API_KEY, process.env.SOLAPI_SECRET_KEY);
        return await solapiMessageService.send({
            ...params,
            from: process.env.SOLAPI_SENDER,
        });
    }
}
exports.SolapiUtils = SolapiUtils;
//# sourceMappingURL=solapi.utils.js.map