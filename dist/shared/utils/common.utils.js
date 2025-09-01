"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonUtils = exports.chunk = void 0;
const chunk = (size, xs) => {
    return xs.reduce((segments, _, index) => index % size === 0
        ? [...segments, xs.slice(index, index + size)]
        : segments, []);
};
exports.chunk = chunk;
class CommonUtils {
}
exports.CommonUtils = CommonUtils;
_a = CommonUtils;
CommonUtils.calcDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = _a.deg2rad(lat2 - lat1);
    const dLon = _a.deg2rad(lng2 - lng1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(_a.deg2rad(lat1)) *
            Math.cos(_a.deg2rad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};
CommonUtils.deg2rad = (deg) => {
    return deg * (Math.PI / 180);
};
//# sourceMappingURL=common.utils.js.map