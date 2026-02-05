"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiListResponse = void 0;
const swagger_1 = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const ApiListResponse = (model, meta) => {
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
                        meta: {
                            description: 'meta',
                            type: 'object',
                            properties: {
                                limit: {
                                    description: '현재 데이터 갯수',
                                    type: 'number',
                                },
                                page: {
                                    description: '현재 페이지',
                                    type: 'number',
                                },
                                totalCount: {
                                    description: '총 데이터 갯수',
                                    type: 'number',
                                },
                                totalPage: {
                                    description: '총 페이지 수',
                                    type: 'number',
                                },
                                ...meta,
                            },
                        },
                        data: {
                            type: 'array',
                            items: { $ref: (0, swagger_1.getSchemaPath)(model) },
                        },
                    },
                },
            ],
        },
    }), (0, swagger_1.ApiExtraModels)(model));
};
exports.ApiListResponse = ApiListResponse;
//# sourceMappingURL=baseListResponse.js.map