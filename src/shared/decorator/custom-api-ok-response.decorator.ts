import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const CustomApiOkResponse = <TModel extends Type<unknown> | null>(
  model?: TModel,
  isArray: boolean = false,
) => {
  const schemaProperties: Record<string, any> = {
    statusCode: {
      description: '상태코드',
      default: 200,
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
          type: isArray ? 'array' : 'object', // 배열 여부에 따라 타입 지정
          ...(isArray
            ? { items: { $ref: getSchemaPath(model) } } // 배열 아이템의 참조
            : { $ref: getSchemaPath(model) }), // 단일 객체의 참조
        }
      : {
          description: 'data (모델이 없음)',
          type: 'object',
          default: {},
        },
  };

  const decorators = [
    ApiOkResponse({
      description: '조회완료',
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
