"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENTITLED_SUBSCRIPTION_STATUSES = exports.SubscriptionStatusEnum = void 0;
var SubscriptionStatusEnum;
(function (SubscriptionStatusEnum) {
    SubscriptionStatusEnum["PENDING"] = "PENDING";
    SubscriptionStatusEnum["ACTIVE"] = "ACTIVE";
    SubscriptionStatusEnum["CANCELED"] = "CANCELED";
    SubscriptionStatusEnum["GRACE"] = "GRACE";
    SubscriptionStatusEnum["ON_HOLD"] = "ON_HOLD";
    SubscriptionStatusEnum["EXPIRED"] = "EXPIRED";
    SubscriptionStatusEnum["REVOKED"] = "REVOKED";
})(SubscriptionStatusEnum || (exports.SubscriptionStatusEnum = SubscriptionStatusEnum = {}));
exports.ENTITLED_SUBSCRIPTION_STATUSES = [
    SubscriptionStatusEnum.ACTIVE,
    SubscriptionStatusEnum.CANCELED,
    SubscriptionStatusEnum.GRACE,
];
//# sourceMappingURL=subscription-status.enum.js.map