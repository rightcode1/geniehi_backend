"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiDataResponse = exports.DataResponse = void 0;
const swagger_1 = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const responseSuccess_dto_1 = require("../dto/responseSuccess.dto");
class DataResponse extends responseSuccess_dto_1.baseResponse {
}
exports.DataResponse = DataResponse;
const ApiDataResponse = (model) => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiOkResponse)({
        description: '성공',
        schema: {
            allOf: [
                {
                    properties: {
                        statusCode: {
                            description: '상태코드',
                            default: 200,
                            type: 'number',
                        },
                        message: {
                            description: '서버메시지',
                            default: 'success',
                            type: 'string',
                        },
                        data: {
                            description: 'data',
                            type: 'object',
                            $ref: (0, swagger_1.getSchemaPath)(model),
                        },
                    },
                },
            ],
        },
    }), (0, swagger_1.ApiExtraModels)(model));
};
exports.ApiDataResponse = ApiDataResponse;
//# sourceMappingURL=baseDataResponse.js.map