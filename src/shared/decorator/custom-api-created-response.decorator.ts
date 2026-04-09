import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  getSchemaPath,
} from '@nestjs/swagger';

export const CustomApiCreatedResponse = <TModel extends Type<unknown> | null>(
  model?: TModel,
  isArray: boolean = false,
) => {
  const schemaProperties: Record<string, any> = {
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
            ? { items: { $ref: getSchemaPath(model) } }
            : { $ref: getSchemaPath(model) }),
        }
      : {
          description: 'data (모델이 없음)',
          type: 'object', // 모델이 null일 때는 빈 객체로 반환
          default: {},
        },
  };

  const decorators = [
    ApiCreatedResponse({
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

  // 모델이 null이 아닌 경우에만 ApiExtraModels 추가
  if (model) {
    decorators.push(ApiExtraModels(model));
  }

  return applyDecorators(...decorators);
};
