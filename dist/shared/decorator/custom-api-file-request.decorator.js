"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomApiFileRequest = CustomApiFileRequest;
const common_1 = require("@nestjs/common");
const api_file_decorator_1 = require("./api-file.decorator");
const swagger_1 = require("@nestjs/swagger");
function CustomApiFileRequest(props = {
    isArray: false,
    fileName: 'image',
}) {
    return (0, common_1.applyDecorators)((0, api_file_decorator_1.ApiFile)(props.fileName, props.isArray), (0, swagger_1.ApiConsumes)('multipart/form-data'));
}
//# sourceMappingURL=custom-api-file-request.decorator.js.map