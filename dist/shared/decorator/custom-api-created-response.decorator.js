"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomApiCreatedResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const CustomApiCreatedResponse = (model, isArray = false) => {
    const schemaProperties = {
        statusCode: {
            description: '상태코드',
            default: 201,
            type: 'number',
        },
        success: {
            description: '성공여부',
            default: true,
            type: 'boolean',
        },
        message: {
            description: '메세지',
            default: null,
            type: 'string',
        },
        data: model
            ? {
                description: 'data',
                type: isArray ? 'array' : 'object',
                ...(isArray
                    ? { items: { $ref: (0, swagger_1.getSchemaPath)(model) } }
                    : { $ref: (0, swagger_1.getSchemaPath)(model) }),
            }
            : {
                description: 'data (모델이 없음)',
                type: 'object',
                default: {},
            },
    };
    const decorators = [
        (0, swagger_1.ApiCreatedResponse)({
            description: '등록완료',
            schema: {
                allOf: [
                    {
                        properties: schemaProperties,
                    },
                ],
            },
        }),
    ];
    if (model) {
        decorators.push((0, swagger_1.ApiExtraModels)(model));
    }
    return (0, common_1.applyDecorators)(...decorators);
};
exports.CustomApiCreatedResponse = CustomApiCreatedResponse;
//# sourceMappingURL=custom-api-created-response.decorator.js.map