"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let GlobalExceptionFilter = class GlobalExceptionFilter {
    catch(exception, host) {
        const http = host.switchToHttp();
        const response = http.getResponse();
        if (exception instanceof common_1.HttpException) {
            const status = exception.getStatus();
            const exceptionRes = exception.getResponse();
            console.log(exceptionRes);
            let message = exception.message;
            if (typeof exceptionRes === 'object') {
                if (typeof exceptionRes['message'] === 'string') {
                    message = exceptionRes['message'];
                }
                else {
                    message = exceptionRes['message'][0];
                }
            }
            response.status(status).json({
                statusCode: status,
                success: false,
                message: message,
                data: {},
            });
        }
        else {
            const status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            response.status(status).json({
                statusCode: status,
                success: false,
                message: exception.message,
                data: {},
            });
        }
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException, Error)
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map