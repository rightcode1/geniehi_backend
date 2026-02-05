"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalTimeTransform = LocalTimeTransform;
const class_transformer_1 = require("class-transformer");
const dayjs_1 = __importDefault(require("dayjs"));
const utc_1 = __importDefault(require("dayjs/plugin/utc"));
const timezone_1 = __importDefault(require("dayjs/plugin/timezone"));
dayjs_1.default.extend(utc_1.default);
dayjs_1.default.extend(timezone_1.default);
function LocalTimeTransform() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value)
            return null;
        return (0, dayjs_1.default)(value).tz('Asia/Seoul').format('YYYY-MM-DD HH:mm:ss');
    });
}
//# sourceMappingURL=local-time-transform.decorator.js.map